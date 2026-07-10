const Url = require('../models/Url');
const generateCode = require('../utils/generateCode');

const isValidHttpUrl = (value) => {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch (error) {
    return false;
  }
};

const getBaseUrl = (req) => {
  const fallbackBaseUrl = `${req.protocol}://${req.get('host')}`;
  return (process.env.BASE_URL || fallbackBaseUrl).replace(/\/$/, '');
};

const buildShortUrl = (req, shortCode) => `${getBaseUrl(req)}/${shortCode}`;

const shortenUrl = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: 'URL is required',
      });
    }

    const originalUrl = url.trim();

    if (!isValidHttpUrl(originalUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid URL',
      });
    }

    const existingUrl = await Url.findOne({ originalUrl });

    if (existingUrl) {
      return res.status(200).json({
        success: true,
        shortCode: existingUrl.shortCode,
        shortUrl: buildShortUrl(req, existingUrl.shortCode),
        originalUrl: existingUrl.originalUrl,
      });
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const shortCode = generateCode();

      try {
        const createdUrl = await Url.create({ originalUrl, shortCode });

        return res.status(201).json({
          success: true,
          shortCode: createdUrl.shortCode,
          shortUrl: buildShortUrl(req, createdUrl.shortCode),
          originalUrl: createdUrl.originalUrl,
        });
      } catch (error) {
        if (error.code === 11000 && error.keyPattern && error.keyPattern.shortCode) {
          continue;
        }

        if (error.code === 11000 && error.keyPattern && error.keyPattern.originalUrl) {
          const duplicateUrl = await Url.findOne({ originalUrl });

          if (duplicateUrl) {
            return res.status(200).json({
              success: true,
              shortCode: duplicateUrl.shortCode,
              shortUrl: buildShortUrl(req, duplicateUrl.shortCode),
              originalUrl: duplicateUrl.originalUrl,
            });
          }
        }

        throw error;
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to generate a unique short code',
    });
  } catch (error) {
    console.error('Shorten URL error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to shorten the URL',
    });
  }
};

const redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOneAndUpdate(
      { shortCode },
      { $inc: { clicks: 1 } },
      { new: true }
    );

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'URL not found',
      });
    }

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to process redirect',
    });
  }
};

const getUrlAnalytics = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'URL not found',
      });
    }

    return res.status(200).json({
      success: true,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      clicks: url.clicks,
      createdAt: url.createdAt,
    });
  } catch (error) {
    console.error('Analytics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to load analytics',
    });
  }
};

module.exports = {
  shortenUrl,
  redirectUrl,
  getUrlAnalytics,
};
