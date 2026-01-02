
export type FeatureType = '行为序列' | '特征组合' | '行为特征' | '属性特征';
export type FeatureSource = 'Platform' | 'Imported' | 'Custom';
export type FeatureSourceSystem = '雨燕监控' | 'ODPS';

export interface FeatureParameter {
  name: string;
  type: 'string' | 'number' | 'enum';
  options?: string[];
  enabled?: boolean;
}

export interface FeatureScopeConfig {
  type: 'unlimited' | 'page' | 'service' | 'session';
  pages?: { value: string }[];
  services?: {
    type: 'existing' | 'manual';
    value: string;
  }[];
}

// New types for import config
export interface FieldMapping {
  target: string;
  source: string;
}

export interface FeatureAttributeConfig {
  id: number;
  sourceField: string;
  targetField: string;
  dataType: string;
}

export interface FeatureImportConfig {
  yuyanId?: string;
  appId?: string;
  monitoringItem?: { id: string; name: string };
  messageTypes?: { id: string; name: string }[];
  
  odpsProject?: string;
  odpsTable?: string;
  
  fieldMappings: FieldMapping[];
  attributes: FeatureAttributeConfig[];
  filterTree: any; // Using any for the filter group structure for simplicity
}


export interface Feature {
  id: string;
  name: string;
  type: FeatureType;
  description: string;
  scopeConfig: FeatureScopeConfig;
  creator: string;
  lastUpdateTime: string;
  enabled: boolean;
  source: FeatureSource;
  sourceSystem?: FeatureSourceSystem;
  parameters?: FeatureParameter[];
  importConfig?: FeatureImportConfig;
}

export interface BehaviorCondition {
  id: string;
  // details for behavior sequence steps
}

export interface CompositeCondition {
  id: string;
  // details for composite feature logic
}