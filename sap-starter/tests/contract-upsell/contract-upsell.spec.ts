import { ContractDocRow } from "../../models/ContractDocRow.js";
import { EntItemRow } from "../../models/EntItemRow.js";
import { ScheduledActionRow } from "../../models/ScheduledActionRow.js";
import { TablePage } from "../../pages/TablePage.js";
import { ContractsPage } from "../../pages/ContractsPage.js";
import { openBrowserTransaction } from "../../utils/actions.js";
import { expect, test } from "../../fixtures/test-fixtures.js";
import { EntItemsPage } from "../../pages/EntItemsPage.js";

type ContractCase={
    title:string;
    contractId:string;
    knownDefect?:string;
    expected:{
        documents:ContractDocRow[];
        items:EntItemRow[];
        actions:ScheduledActionRow[];
    }

}
const tenant: EntItemRow = { itemNo: "1000", itemType: "Tenant", status: "Provided", startDate: "01.01.2026", endDate: "31.12.2026" };
const bookingRequest: EntItemRow = { itemNo: "5001", itemType: "Request", status: "In Progress", startDate: "", endDate: "" };
const upsellRequest: EntItemRow = { itemNo: "5002", itemType: "Request", status: "In Progress", startDate: "", endDate: "" };

const upsellItems: EntItemRow[] = [
  tenant,
  { itemNo: "1001", itemType: "Phase", status: "Completed", startDate: "01.01.2026", endDate: "29.10.2026" },
  { itemNo: "1002", itemType: "Phase", status: "Open", startDate: "30.10.2026", endDate: "31.12.2026" },
  bookingRequest,
  upsellRequest,
];

const upsellActions: ScheduledActionRow[] = [
  { actionType: "CLOSE_PHASE", targetItem: "1001", status: "Done" },
  { actionType: "OPEN_PHASE", targetItem: "1002", status: "Done" },
  { actionType: "NOTIFY_CUSTOMER", targetItem: "1000", status: "Done" },
];

const contractCases: ContractCase[] = [
  {
    title: "Booking simplu",
    contractId: "C-0100",
    expected: {
      documents: [
        { docNo: "DOC-4100", docType: "Booking", productId: "PRD-CLOUD-01", startDate: "01.01.2026", endDate: "31.12.2026", entId: "ENT-0100" },
      ],
      items: [
        tenant,
        { itemNo: "1001", itemType: "Phase", status: "Open", startDate: "01.01.2026", endDate: "31.12.2026" },
        bookingRequest,
      ],
      actions: [{ actionType: "OPEN_PHASE", targetItem: "1001", status: "Done" }],
    },
  },
  {
    title: "Booking + upsell pe 30.10.2026",
    contractId: "C-0200",
    expected: {
      documents: [
        { docNo: "DOC-4200", docType: "Booking", productId: "PRD-CLOUD-01", startDate: "01.01.2026", endDate: "31.12.2026", entId: "ENT-0200" },
        { docNo: "DOC-4201", docType: "Upsell", productId: "PRD-CLOUD-02", startDate: "30.10.2026", endDate: "31.12.2026", entId: "ENT-0200" },
      ],
      items: upsellItems,
      actions: upsellActions,
    },
  },
  // {
  //   title: "Booking + upsell, faza noua mutata",
  //   contractId: "C-0300",
  //   knownDefect: "DEFECT: faza 1002 incepe pe 30.12.2026 in loc de 30.10.2026",
  //   expected: {
  //     documents: [
  //       { docNo: "DOC-4300", docType: "Booking", productId: "PRD-CLOUD-01", startDate: "01.01.2026", endDate: "31.12.2026", entId: "ENT-0300" },
  //       { docNo: "DOC-4301", docType: "Upsell", productId: "PRD-CLOUD-02", startDate: "30.12.2026", endDate: "31.12.2026", entId: "ENT-0300" },
  //     ],
  //     items: upsellItems,
  //     actions: upsellActions,
  //   },
];


test.describe("Beginer", () => {
   for(const c of contractCases){
    
      test(`${c.contractId} ${c.title}`, async ({contractsPage})=>{
        await contractsPage.open();
        await contractsPage.searchContract(c.contractId);
        await expect(contractsPage.resultCount).toHaveText(`${c.expected.documents.length} rows`);
        expect(await contractsPage.readRows()).toEqual(c.expected.documents)

      })
      
   }

});


test.describe("Middle",()=>{

   for(const c of contractCases){
      test(`${c.contractId} ${c.title} middle`,async ({contractsPage,entItemsPage})=>{

        await contractsPage.open();
        await contractsPage.searchContract(c.contractId);
        await expect(contractsPage.resultCount).toHaveText(`${c.expected.documents.length} rows`);
        const entId =  (await contractsPage.readRow(0)).entId
        await entItemsPage.open();
        await entItemsPage.searchEntitlement(entId);
        await expect(entItemsPage.resultCount).toHaveText(`${c.expected.items.length} rows`);
        expect(await entItemsPage.readRows()).toEqual(c.expected.items);
      })
   }


})


test.describe("Experienced",()=>{

   for(const c of contractCases){
      test(`${c.contractId} ${c.title} schelduled ale ultimul document`,async ({scheduledActionsPage})=>{

        const lastDocument=c.expected.documents[c.expected.documents.length-1];
        await scheduledActionsPage.open();

        await scheduledActionsPage.searchDocNo(lastDocument.docNo);
          await expect(scheduledActionsPage.resultCount).toHaveText(`${c.expected.actions.length} rows`);
          expect(await scheduledActionsPage.readRows()).toEqual(c.expected.actions);
       
      })
   }


})
