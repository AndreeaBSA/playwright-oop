import { TablePage } from "./TablePage.js";
import { tables } from "../utils/test-data.js";
import { EntItemRow } from "../models/EntItemRow.js";

export class EntItemsPage extends TablePage {
  readonly tableName = tables.entItems;
  readonly columns = ["ITEM_NO", "ITEM_TYPE", "STATUS", "START_DATE", "END_DATE"];
 
async searchEntitlement(entId: string) {
  await this.executeTable(this.tableName, { ENT_ID: entId });
}
async readRow(rowIndex: number): Promise<EntItemRow> {
  return {
    itemNo: await this.getCellText(rowIndex, "ITEM_NO"),
    itemType: await this.getCellText(rowIndex, "ITEM_TYPE"),
    status: await this.getCellText(rowIndex, "STATUS"),
    startDate: await this.getCellText(rowIndex, "START_DATE"),
    endDate: await this.getCellText(rowIndex, "END_DATE"),
  };
}
async readRows(): Promise<EntItemRow[]> {
  const rows: EntItemRow[] = [];
  const count = await this.getRowCount();
  for (let index = 0; index < count; index += 1) {
    rows.push(await this.readRow(index));
  }
  return rows;
}

}