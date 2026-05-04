const { Router } = require('express');
const { findByRegistryId, findByName } = require('../elasticsearch');

const router = Router();

router.get('/', async (req, res) => {
  const { registry_id, name } = req.query;

  if (!registry_id && !name) {
    return res.status(400).json({
      error: 'Query parameter required: registry_id (exact match) or name (partial match)',
    });
  }

  if (registry_id && name) {
    return res.status(400).json({
      error: 'Provide only one query parameter: registry_id or name',
    });
  }

  try {
    const results = registry_id
      ? await findByRegistryId(registry_id)
      : await findByName(name);

    res.json({ data: results, total: results.length });
  } catch (err) {
    console.error('Elasticsearch error:', err.message);
    res.status(502).json({ error: 'Search service unavailable' });
  }
});

module.exports = router;
