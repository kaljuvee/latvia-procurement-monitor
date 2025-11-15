import axios from "axios";
import {
  upsertProcurementNotice,
  createDataSyncLog,
  updateDataSyncLog,
} from "./db";

const BASE_URL = "https://open.iub.gov.lv/data/notice";

interface RawNoticeData {
  identifier: string;
  name: string;
  description?: string;
  noticeType?: string;
  formType?: string;
  cpvType?: string;
  mainNatureType?: string;
  procedureLegalBasis?: string;
  organizationData?: {
    name?: string;
    identifier?: string;
    city?: string;
    electronicMail?: string;
  };
  contactPoint?: {
    name?: string;
    electronicMail?: string;
    telephone?: string;
  };
  tenderingProcess?: {
    procedureType?: string;
    documentsURL?: string;
    publicOpeningDate?: string;
    deadlineReceiptTendersEndDate?: string;
    deadlineReceiptTendersEndTime?: string;
  };
  tenderingTerms?: {
    submissionURL?: string;
  };
  lots?: Array<{
    additionalInformation?: {
      estimatedValue?: string;
    };
    tenderingProcess?: {
      publicOpeningDate?: string;
      deadlineReceiptTendersEndDate?: string;
    };
  }>;
  procurementProject?: {
    description?: string;
  };
  clonedFrom?: string | null;
}

function parseDateTime(dateStr?: string, timeStr?: string): Date | null {
  if (!dateStr) return null;
  
  try {
    // Date format is DD/MM/YYYY
    const [day, month, year] = dateStr.split('/');
    if (!day || !month || !year) return null;
    
    let dateTimeStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    
    if (timeStr) {
      // Time format is HH:MM
      dateTimeStr += `T${timeStr}:00`;
    } else {
      dateTimeStr += 'T00:00:00';
    }
    
    return new Date(dateTimeStr);
  } catch (error) {
    console.error('Error parsing date:', dateStr, timeStr, error);
    return null;
  }
}

export async function fetchAndIngestData(dateStr: string) {
  const startedAt = new Date();
  
  // Format: YYYY/MM/DD-MM-YYYY.json
  const [year, month, day] = dateStr.split('-')[0].split('/');
  const fileDate = dateStr.split('/').pop()?.replace('.json', '') || dateStr;
  const fileUrl = `${BASE_URL}/${year}/${month}/${fileDate}.json`;

  console.log(`[DataIngestion] Fetching data from: ${fileUrl}`);

  const logResult = await createDataSyncLog({
    syncDate: new Date(dateStr.split('-')[0]),
    fileUrl,
    status: "in_progress",
    recordsProcessed: 0,
    recordsAdded: 0,
    recordsUpdated: 0,
    startedAt,
  });

  const logId = Number(logResult[0].insertId);

  try {
    const response = await axios.get<RawNoticeData[]>(fileUrl, {
      timeout: 30000,
    });

    const notices = response.data;
    let recordsAdded = 0;
    let recordsUpdated = 0;

    for (const notice of notices) {
      try {
        const existingNotice = await getProcurementNoticeByIdentifier(notice.identifier);
        
        const publicOpeningDate = parseDateTime(
          notice.tenderingProcess?.publicOpeningDate || notice.lots?.[0]?.tenderingProcess?.publicOpeningDate
        );
        
        const deadlineReceiptTendersDate = parseDateTime(
          notice.tenderingProcess?.deadlineReceiptTendersEndDate || notice.lots?.[0]?.tenderingProcess?.deadlineReceiptTendersEndDate,
          notice.tenderingProcess?.deadlineReceiptTendersEndTime
        );

        await upsertProcurementNotice({
          identifier: notice.identifier,
          countryCode: "LVA",
          name: notice.name,
          description: notice.description || notice.procurementProject?.description || null,
          noticeType: notice.noticeType || null,
          formType: notice.formType || null,
          cpvType: notice.cpvType || null,
          mainNatureType: notice.mainNatureType || null,
          procedureType: notice.tenderingProcess?.procedureType || null,
          procedureLegalBasis: notice.procedureLegalBasis || null,
          organizationName: notice.organizationData?.name || null,
          organizationIdentifier: notice.organizationData?.identifier || null,
          organizationCity: notice.organizationData?.city || null,
          organizationEmail: notice.organizationData?.electronicMail || null,
          contactName: notice.contactPoint?.name || null,
          contactEmail: notice.contactPoint?.electronicMail || null,
          contactTelephone: notice.contactPoint?.telephone || null,
          publicOpeningDate,
          deadlineReceiptTendersDate,
          documentsURL: notice.tenderingProcess?.documentsURL || null,
          submissionURL: notice.tenderingTerms?.submissionURL || null,
          estimatedValue: notice.lots?.[0]?.additionalInformation?.estimatedValue || null,
          rawData: JSON.stringify(notice),
          clonedFrom: notice.clonedFrom || null,
        });

        if (existingNotice) {
          recordsUpdated++;
        } else {
          recordsAdded++;
        }
      } catch (error) {
        console.error(`[DataIngestion] Error processing notice ${notice.identifier}:`, error);
      }
    }

    await updateDataSyncLog(logId, {
      status: "success",
      recordsProcessed: notices.length,
      recordsAdded,
      recordsUpdated,
      completedAt: new Date(),
    });

    console.log(
      `[DataIngestion] Successfully processed ${notices.length} notices (${recordsAdded} added, ${recordsUpdated} updated)`
    );

    return {
      success: true,
      recordsProcessed: notices.length,
      recordsAdded,
      recordsUpdated,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    await updateDataSyncLog(logId, {
      status: "failed",
      errorMessage,
      completedAt: new Date(),
    });

    console.error(`[DataIngestion] Failed to fetch or process data:`, error);

    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function fetchLatestData() {
  // Get yesterday's date since today's file may not be published yet
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const day = String(yesterday.getDate()).padStart(2, '0');
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const year = yesterday.getFullYear();
  
  const dateStr = `${year}/${month}/${day}-${month}-${year}`;
  
  return fetchAndIngestData(dateStr);
}

// Import the function we need
import { getProcurementNoticeByIdentifier } from "./db";
