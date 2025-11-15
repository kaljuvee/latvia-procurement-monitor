import { fetchLatestData } from './server/dataIngestion.ts';

console.log('Testing data ingestion from Latvia Procurement Monitoring Bureau...');
console.log('This will fetch today\'s procurement notices and store them in the database.\n');

try {
  const result = await fetchLatestData();
  
  if (result.success) {
    console.log('✅ Data ingestion successful!');
    console.log(`   Records processed: ${result.recordsProcessed}`);
    console.log(`   New records: ${result.recordsAdded}`);
    console.log(`   Updated records: ${result.recordsUpdated}`);
  } else {
    console.log('❌ Data ingestion failed:');
    console.log(`   Error: ${result.error}`);
  }
} catch (error) {
  console.error('❌ Unexpected error:', error);
}
