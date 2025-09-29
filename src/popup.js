/**
 * @fileoverview This script handles the logic for the Chrome extension's popup.
 * It determines and displays the viewport size of the active tab and allows
 * the user to copy these dimensions to the clipboard.
 */

'use strict';

/**
 * A helper function to display a specific error state in the popup UI.
 * @param {string} message The user-friendly message to display.
 * @param {HTMLElement} displayElement The HTML element for displaying the status.
 * @param {HTMLButtonElement} buttonElement The HTML button element to disable.
 */
function displayError(message, displayElement, buttonElement) {
  if (displayElement) {
    displayElement.textContent = message;
    displayElement.style.color = '#d9534f'; // A clear red for errors.
  }
  if (buttonElement) {
    buttonElement.disabled = true;
    buttonElement.textContent = 'N/A';
  }
}

/**
 * Injects a content script into the specified tab to get its viewport dimensions.
 * @param {number} tabId The ID of the tab to inject the script into.
 * @returns {Promise<{width: number, height: number}>} A promise that resolves with the viewport dimensions.
 */
function getViewportDimensions(tabId) {
  return new Promise((resolve, reject) => {
    // Check if the scripting API is available. This is a defensive check.
    if (!chrome.scripting) {
      return reject(new Error('chrome.scripting API not available. Check permissions.'));
    }

    chrome.scripting.executeScript(
      {
        target: { tabId: tabId },
        func: () => ({
          width: window.innerWidth,
          height: window.innerHeight,
        }),
      },
      (injectionResults) => {
        // The most common error is trying to inject into a restricted page (e.g., chrome:// URLs).
        if (chrome.runtime.lastError) {
          return reject(new Error(`Cannot access page: ${chrome.runtime.lastError.message}`));
        }
        // Handle cases where the injection fails without a runtime error.
        if (!injectionResults || injectionResults.length === 0 || !injectionResults[0].result) {
          return reject(new Error('Failed to retrieve viewport dimensions.'));
        }
        resolve(injectionResults[0].result);
      }
    );
  });
}

/**
 * Initializes the popup, fetches viewport data, and sets up event listeners.
 */
async function initializePopup() {
  const resolutionDisplay = document.getElementById('resolution-display');
  const copyButton = document.getElementById('copy-button');

  // Defensive check for critical UI elements.
  if (!resolutionDisplay || !copyButton) {
    console.error('Fatal Error: Popup DOM elements are missing.');
    return; // Stop execution if the UI isn't as expected.
  }

  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!activeTab || typeof activeTab.id === 'undefined') {
      throw new Error('Could not identify the active tab.');
    }

    const dimensions = await getViewportDimensions(activeTab.id);
    const { width, height } = dimensions;

    resolutionDisplay.textContent = `${width}x${height}`;

    copyButton.addEventListener('click', () => {
      const copyText = `-width=${width} -height=${height}`;
      navigator.clipboard.writeText(copyText).then(
        () => {
          copyButton.textContent = 'Copied!';
          setTimeout(() => {
            copyButton.textContent = 'Copy';
          }, 2000);
        },
        (err) => {
          // This is a fallback for the rare case where clipboard writing fails.
          console.error('Clipboard write failed:', err);
          displayError('Copy failed', resolutionDisplay, copyButton);
        }
      );
    });
  } catch (error) {
    // Log the detailed technical error for debugging.
    console.error('Detailed Error:', error.message);

    // Display a clear, user-friendly message in the UI.
    const userMessage = error.message.includes('Cannot access page')
      ? 'Cannot access this page'
      : 'An unexpected error occurred';
    displayError(userMessage, resolutionDisplay, copyButton);
  }
}

// Kick off the popup initialization process once the DOM is ready.
document.addEventListener('DOMContentLoaded', initializePopup);
