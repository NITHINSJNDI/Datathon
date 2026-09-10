const TABLES = [
  {
    table_name: "Cases",
    columns: [
      { column_name: "case_id", data_type: "varchar", max_length: 255 },
      { column_name: "crime_type", data_type: "varchar", max_length: 255 },
      { column_name: "location", data_type: "varchar", max_length: 255 },
      { column_name: "date", data_type: "varchar", max_length: 255 },
      { column_name: "time_range", data_type: "varchar", max_length: 255 },
      { column_name: "description", data_type: "varchar", max_length: 2000 },
      { column_name: "modus_operandi", data_type: "varchar", max_length: 255 },
      { column_name: "gang_name", data_type: "varchar", max_length: 255 }
    ]
  },
  {
    table_name: "Hotspots",
    columns: [
      { column_name: "case_id", data_type: "varchar", max_length: 255 },
      { column_name: "offender_id", data_type: "varchar", max_length: 255 },
      { column_name: "lat", data_type: "double" },
      { column_name: "lng", data_type: "double" },
      { column_name: "type", data_type: "varchar", max_length: 255 }
    ]
  },
  {
    table_name: "AuditLogs",
    columns: [
      { column_name: "time", data_type: "varchar", max_length: 255 },
      { column_name: "user_entity", data_type: "varchar", max_length: 255 },
      { column_name: "role", data_type: "varchar", max_length: 255 },
      { column_name: "action", data_type: "varchar", max_length: 255 }
    ]
  },
  {
    table_name: "SensitiveCaseData",
    columns: [
      { column_name: "case_id", data_type: "varchar", max_length: 255 },
      { column_name: "victim_name", data_type: "varchar", max_length: 255 },
      { column_name: "phone_number", data_type: "varchar", max_length: 255 },
      { column_name: "address", data_type: "varchar", max_length: 2000 }
    ]
  }
];

// Re-using the valid Access Token we generated 20 minutes ago!
const accessToken = '1000.6d78db4e476aeda83a6600d76971a1b0.a0fea45e9ac91675de2d58354745a962';
const projectId = '45321000000015010';

async function createTable(tableDef) {
  const url = `https://api.catalyst.zoho.in/baas/v1/project/${projectId}/table`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Zoho-oauthtoken ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ table_name: tableDef.table_name })
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function addColumn(tableId, columnDef) {
  const url = `https://api.catalyst.zoho.in/baas/v1/project/${projectId}/table/${tableId}/column`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Zoho-oauthtoken ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(columnDef)
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  console.log("Starting automated table creation via Catalyst API...");

  for (const tableDef of TABLES) {
    console.log(`\n[${tableDef.table_name}] Creating table...`);
    const tResult = await createTable(tableDef);
    console.log(`[${tableDef.table_name}] Status: ${tResult.status}`, JSON.stringify(tResult.data));

    let tableId = tResult.data && tResult.data.data && tResult.data.data.table_id;
    if (tableId) {
      console.log(`[${tableDef.table_name}] Table created (ID: ${tableId}). Adding ${tableDef.columns.length} columns...`);
      for (const col of tableDef.columns) {
        const cResult = await addColumn(tableId, col);
        console.log(`  -> Column '${col.column_name}' (${col.data_type}):`, cResult.status === 200 ? 'OK' : JSON.stringify(cResult.data));
      }
    }
  }

  console.log("\nAutomated table creation sequence complete!");
}

run();
