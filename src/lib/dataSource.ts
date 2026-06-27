// ============================================================
// データアクセス抽象化レイヤ
//
// 今回は MockSapSource のみ実装。
// 将来、実SAP接続(A方式)やCSV取込(B方式)は、この DataSource を
// 実装するだけで差し替え可能（画面・分析エンジンは無変更）。
// ============================================================

import type { JournalLine } from "./types";
import { MOCK_JOURNAL, META } from "./mockData";

export interface DataSource {
  readonly name: string;
  getJournalLines(): Promise<JournalLine[]>;
  getMeta(): Promise<{
    regions: readonly string[];
    products: readonly string[];
    fiscalYear: { current: string; previous: string };
  }>;
}

/** モックSAPデータソース（SAP標準テーブル相当を内蔵） */
export class MockSapSource implements DataSource {
  readonly name = "MockSAP";
  async getJournalLines(): Promise<JournalLine[]> {
    return MOCK_JOURNAL;
  }
  async getMeta() {
    return META;
  }
}

// 将来:
// export class SapDirectSource implements DataSource { ... } // A方式 (pyodbc/REST proxy)
// export class CsvSource implements DataSource { ... }       // B方式 (CSVアップロード)

/** 現在有効なデータソース（環境変数で切替できる余地を残す） */
export function getDataSource(): DataSource {
  return new MockSapSource();
}
