
export interface DiagnosisResult {
  plantName: string;
  condition: string;
  isHealthy: boolean;
  confidence: number;
  symptoms: string[];
  recommendations: string[];
  severity: 'Low' | 'Medium' | 'High';
  summary: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: number;
  imageUrl: string;
  diagnosis: DiagnosisResult;
}

export interface PlantStats {
  name: string;
  count: number;
  healthy: number;
  diseased: number;
}
