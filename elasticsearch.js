const { Client } = require('@elastic/elasticsearch');

const client = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD
    ? {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD,
      }
    : undefined,
});

const INDEX = process.env.ELASTICSEARCH_INDEX || 'businesses';

async function findByRegistryId(registryId) {
  const response = await client.search({
    index: INDEX,
    query: {
      term: { registry_id: registryId },
    },
  });

  return response.hits.hits.map(hit => ({ id: hit._id, ...hit._source }));
}

async function findByName(name) {
  const response = await client.search({
    index: INDEX,
    query: {
      match: {
        name: {
          query: name,
          operator: 'and',
          fuzziness: 'AUTO',
        },
      },
    },
  });

  return response.hits.hits.map(hit => ({ id: hit._id, ...hit._source }));
}

module.exports = { client, INDEX, findByRegistryId, findByName };
