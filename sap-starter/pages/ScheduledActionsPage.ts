import { TablePage } from "./TablePage.js";
import { tables } from "../utils/test-data.js";
import { ScheduledActionRow } from "../models/ScheduledActionRow.js";

export class ScheduledActionsPage extends TablePage {
  readonly tableName = tables.scheduledActions;
  readonly columns = ["ACTION_ID", "DOC_NO", "ACTION_TYPE", "TARGET_ITEM", "STATUS"];
 
async searchDocNo(docNo: string) {
  await this.executeTable(this.tableName, { DOC_NO: docNo });
}
async readRow(rowIndex: number): Promise<ScheduledActionRow> {
  return {
    actionType: await this.getCellText(rowIndex, "ACTION_TYPE"),
    targetItem: await this.getCellText(rowIndex, "TARGET_ITEM"),
    status: await this.getCellText(rowIndex, "STATUS"),
  };
}
async readRows(): Promise<ScheduledActionRow[]> {
  const rows: ScheduledActionRow[] = [];
  const count = await this.getRowCount();
  for (let index = 0; index < count; index += 1) {
    rows.push(await this.readRow(index));
  }
  return rows;
}

}