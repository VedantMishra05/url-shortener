const express = require('express');
const { shortenUrl, getUrlAnalytics } = require('../../url-shortner/controllers/urlController');

const router = express.Router();

router.post('/shorten', shortenUrl);
router.get('/:shortCode', getUrlAnalytics);

module.exports = router;
