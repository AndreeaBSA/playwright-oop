import { TablePage } from "./TablePage.js";
import { tables } from "../utils/test-data.js";
import { ContractDocRow } from "../models/ContractDocRow.js";

export class ContractsPage extends TablePage {
  readonly tableName = tables.contracts;
  readonly columns = ["DOC_NO", "DOC_TYPE", "PRODUCT_ID", "START_DATE", "END_DATE", "ENT_ID"];
 
async searchContract(contractId: string) {
  await this.executeTable(this.tableName, { CONTRACT_ID: contractId });
}
async readRow(rowIndex: number): Promise<ContractDocRow> {
  return {
    docNo: await this.getCellText(rowIndex, "DOC_NO"),
    docType: await this.getCellText(rowIndex, "DOC_TYPE"),
    productId: await this.getCellText(rowIndex, "PRODUCT_ID"),
    startDate: await this.getCellText(rowIndex, "START_DATE"),
    endDate: await this.getCellText(rowIndex, "END_DATE"),
    entId: await this.getCellText(rowIndex, "ENT_ID"),
  };
}
async readRows(): Promise<ContractDocRow[]> {
  const rows: ContractDocRow[] = [];
  const count = await this.getRowCount();
  for (let index = 0; index < count; index += 1) {
    rows.push(await this.readRow(index));
  }
  return rows;
}




}