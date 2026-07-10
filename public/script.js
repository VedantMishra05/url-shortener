const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const submitButton = document.getElementById('submit-button');
const loadingIndicator = document.getElementById('loading-indicator');
const errorMessage = document.getElementById('error-message');
const resultCard = document.getElementById('result-card');
const shortUrlLink = document.getElementById('short-url-link');
const originalUrlText = document.getElementById('original-url');
const copyButton = document.getElementById('copy-button');

const toggleLoading = (isLoading) => {
  loadingIndicator.classList.toggle('hidden', !isLoading);
  submitButton.disabled = isLoading;
  urlInput.disabled = isLoading;
};

const showError = (message) => {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
};

const clearFeedback = () => {
  errorMessage.textContent = '';
  errorMessage.classList.add('hidden');
  resultCard.classList.add('hidden');
};

const getClipboardLabel = () => {
  const defaultLabel = 'Copy to clipboard';
  const copiedLabel = 'Copied!';

  return { defaultLabel, copiedLabel };
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFeedback();

  const url = urlInput.value.trim();

  if (!url) {
    showError('URL is required.');
    return;
  }

  try {
    new URL(url);
  } catch (error) {
    showError('Please enter a valid URL.');
    return;
  }

  try {
    toggleLoading(true);

    const response = await fetch('/api/url/shorten', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to shorten the URL.');
    }

    shortUrlLink.textContent = data.shortUrl;
    shortUrlLink.href = data.shortUrl;
    originalUrlText.textContent = data.originalUrl;
    resultCard.classList.remove('hidden');
  } catch (error) {
    showError(error.message || 'Something went wrong.');
  } finally {
    toggleLoading(false);
  }
});

copyButton.addEventListener('click', async () => {
  const clipboardText = shortUrlLink.href;

  if (!clipboardText || clipboardText === '#') {
    return;
  }

  try {
    await navigator.clipboard.writeText(clipboardText);
    const labels = getClipboardLabel();
    copyButton.textContent = labels.copiedLabel;
    setTimeout(() => {
      copyButton.textContent = labels.defaultLabel;
    }, 1500);
  } catch (error) {
    showError('Copy to clipboard is unavailable in this browser.');
  }
});
