/**
 * Creates the Elasticsearch index with proper mappings and seeds sample documents.
 * Run once: npm run setup
 */
const { client, INDEX } = require('../elasticsearch');

const MAPPINGS = {
  properties: {
    registry_id:        { type: 'keyword' },
    name:               { type: 'text', analyzer: 'standard' },
    status:             { type: 'keyword' },
    address:            { type: 'text' },
    enrichment_status:  { type: 'keyword' },
    updated_at:         { type: 'date' },
  },
};

const SAMPLE_DOCUMENTS = [
  {
    registry_id: 'REG-001',
    name: 'Acme Corporation',
    status: 'active',
    address: '123 Main St, Springfield, IL 62701',
    enrichment_status: 'enriched',
    updated_at: '2025-11-01T10:00:00Z',
  },
  {
    registry_id: 'REG-002',
    name: 'Acme Logistics',
    status: 'active',
    address: '456 Oak Ave, Chicago, IL 60601',
    enrichment_status: 'pending',
    updated_at: '2025-12-15T08:30:00Z',
  },
  {
    registry_id: 'REG-003',
    name: 'Global Tech Solutions',
    status: 'inactive',
    address: '789 Pine Rd, Austin, TX 78701',
    enrichment_status: 'enriched',
    updated_at: '2026-01-20T14:45:00Z',
  },
  {
    registry_id: 'REG-004',
    name: 'Sunrise Bakery',
    status: 'active',
    address: '10 Elm St, Portland, OR 97201',
    enrichment_status: 'failed',
    updated_at: '2026-03-05T09:00:00Z',
  },
];

async function setup() {
  const exists = await client.indices.exists({ index: INDEX });

  if (exists) {
    console.log(`Index "${INDEX}" already exists — deleting for clean setup.`);
    await client.indices.delete({ index: INDEX });
  }

  await client.indices.create({ index: INDEX, mappings: MAPPINGS });
  console.log(`Index "${INDEX}" created.`);

  const operations = SAMPLE_DOCUMENTS.flatMap(doc => [
    { index: { _index: INDEX } },
    doc,
  ]);

  const { errors, items } = await client.bulk({ operations, refresh: true });

  if (errors) {
    const failed = items.filter(item => item.index?.error);
    console.error('Some documents failed to index:', JSON.stringify(failed, null, 2));
  } else {
    console.log(`Indexed ${SAMPLE_DOCUMENTS.length} sample documents.`);
  }
}

setup()
  .then(() => {
    console.log('Setup complete.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Setup failed:', err.message);
    process.exit(1);
  });
