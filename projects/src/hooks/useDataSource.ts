'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type { DataSourceConfig } from '@/types/designer';

interface UseDataSourceResult {
  data: any[] | null;
  loading: boolean;
  error: string | null;
  lastFetchTime: number | null;
  refetch: () => void;
}

/**
 * Hook to fetch and manage data from various sources
 */
export function useDataSource(
  config: DataSourceConfig | undefined,
  isPreview: boolean = false
): UseDataSourceResult {
  const [data, setData] = useState<any[] | null>(null);
  // 如果有数据源配置，初始 loading 为 true，等待数据加载完成
  const [loading, setLoading] = useState(!!config && config.type !== 'static');
  const [error, setError] = useState<string | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // 使用稳定的 config key 避免无限循环
  const configKey = useMemo(() => {
    if (!config) return '';
    return JSON.stringify({
      type: config.type,
      tableId: config.tableConfig?.tableId,
      apiUrl: config.apiUrl,
      refreshInterval: config.refreshInterval,
    });
  }, [config]);

  const extractDataByPath = useCallback((obj: any, path: string): any => {
    if (!path) return obj;
    
    const keys = path.split('.');
    let result = obj;
    
    for (const key of keys) {
      if (result == null) return null;
      
      // Handle array notation like "items[0]"
      const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/);
      if (arrayMatch) {
        result = result[arrayMatch[1]];
        if (Array.isArray(result)) {
          result = result[parseInt(arrayMatch[2])];
        } else {
          return null;
        }
      } else {
        result = result[key];
      }
    }
    
    return result;
  }, []);

  const fetchData = useCallback(async () => {
    if (!config) return;

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setError(null);

    try {
      if (config.type === 'static') {
        // Static data - use directly
        setData(config.staticData || null);
        setLastFetchTime(Date.now());
      } else if (config.type === 'table' && config.tableConfig?.tableId) {
        // Table data source - fetch from data table API
        const response = await fetch(`/api/data-tables/${config.tableConfig.tableId}/data`, {
          signal: abortController.signal,
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error || '数据表获取失败');
        }

        // Transform data based on table config
        let tableData = result.data || [];
        
        // Apply limit if specified
        if (config.tableConfig.limit && config.tableConfig.limit > 0) {
          tableData = tableData.slice(0, config.tableConfig.limit);
        }
        
        // Keep all fields from the original data (don't filter columns)
        // This ensures filter components can access any field they need
        setData(tableData);
        setLastFetchTime(Date.now());
      } else if (config.type === 'api' && config.apiUrl) {
        // API data
        const response = await fetch(config.apiUrl, {
          method: config.apiMethod || 'GET',
          headers: config.apiHeaders,
          body: config.apiMethod === 'POST' ? config.apiBody : undefined,
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const json = await response.json();
        
        // Extract data using path
        let extractedData = config.dataPath 
          ? extractDataByPath(json, config.dataPath)
          : json;

        // Ensure it's an array
        if (!Array.isArray(extractedData)) {
          throw new Error('数据必须是数组格式');
        }

        setData(extractedData);
        setLastFetchTime(Date.now());
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Request was cancelled
      }
      
      const errorMessage = err instanceof Error ? err.message : '数据获取失败';
      setError(errorMessage);
      console.error('[DataSource] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [configKey, extractDataByPath, config]);

  // Initial fetch and auto-refresh
  useEffect(() => {
    if (!config) {
      setData(null);
      return;
    }

    // Fetch data for all types (including in designer mode)
    fetchData();

    // Setup auto-refresh
    if (config.refreshInterval && config.refreshInterval > 0 && config.type === 'api') {
      intervalRef.current = setInterval(fetchData, config.refreshInterval * 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [configKey]); // 只依赖 configKey，避免无限循环

  return {
    data,
    loading,
    error,
    lastFetchTime,
    refetch: fetchData,
  };
}
