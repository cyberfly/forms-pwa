/**
 * storage.js — Local Storage Helper
 * ─────────────────────────────────────────────────────────────
 * All form submissions are saved to the browser's localStorage.
 *
 * localStorage is like a simple key-value database in the browser.
 * It persists even after the browser is closed.
 *
 * PHP analogy:
 *   localStorage is like $_SESSION, but permanent.
 *   JSON.stringify() is like serialize().
 *   JSON.parse()     is like unserialize().
 *
 * Storage key used: 'office_submissions'
 * Stored as a JSON array of submission objects.
 *
 * Each submission object looks like:
 * {
 *   id:          'submit_1705312200000',  // unique ID using timestamp
 *   formType:    'leave-application',
 *   submittedAt: '2024-01-15T10:30:00',
 *   status:      'pending',
 *   data:        { ...form fields... }
 * }
 */

// The key name we use to store submissions in localStorage
var STORAGE_KEY = 'office_submissions';

// ─────────────────────────────────────────────────────────────
// saveSubmission(formType, data)
// Saves one form submission to localStorage.
//
// Parameters:
//   formType — a string like 'leave-application' or 'maintenance-request'
//   data     — an object with all the form field values
//
// Returns the saved submission object (with the generated ID).
// ─────────────────────────────────────────────────────────────
function saveSubmission(formType, data) {
  // TODO: Load existing submissions using getAllSubmissions()

  // TODO: Build a new submission object with these properties:
  //   id          → 'submit_' + Date.now()
  //   formType    → the formType parameter
  //   submittedAt → new Date().toISOString()
  //   status      → 'pending'
  //   data        → the data parameter

  // TODO: Add the new submission to the FRONT of the array (newest first)
  //       Hint: use array.unshift()

  // TODO: Save the updated array back to localStorage
  //       Hint: localStorage can only store strings — use JSON.stringify()

  // TODO: Return the new submission object
}

// ─────────────────────────────────────────────────────────────
// getAllSubmissions()
// Returns all saved submissions as an array.
// Returns an empty array [] if nothing is saved yet.
// ─────────────────────────────────────────────────────────────
function getAllSubmissions() {
  // TODO: Read the raw string from localStorage using STORAGE_KEY
  //       Hint: localStorage.getItem(key) returns null if not found

  // TODO: If nothing is stored, return an empty array []

  // TODO: Parse the JSON string back into an array and return it
  //       Hint: Use try/catch in case the data is corrupted
  //       On error, return [] as a safe fallback
}

// ─────────────────────────────────────────────────────────────
// getSubmissionsByType(formType)
// Returns only submissions of a specific form type.
//
// Example: getSubmissionsByType('leave-application')
// ─────────────────────────────────────────────────────────────
function getSubmissionsByType(formType) {
  // TODO: Get all submissions using getAllSubmissions()
  // TODO: Filter and return only those where submission.formType === formType
  //       Hint: Use array.filter()
}

// ─────────────────────────────────────────────────────────────
// deleteSubmission(id)
// Removes a submission by its ID.
// ─────────────────────────────────────────────────────────────
function deleteSubmission(id) {
  // TODO: Get all submissions
  // TODO: Filter out the one with matching id (keep all others)
  // TODO: Save the filtered array back to localStorage
}

// ─────────────────────────────────────────────────────────────
// clearAllSubmissions()
// Removes ALL submissions. Use with caution!
// ─────────────────────────────────────────────────────────────
function clearAllSubmissions() {
  // TODO: Remove the storage key from localStorage
  //       Hint: localStorage.removeItem(key)
}

// ─────────────────────────────────────────────────────────────
// formatDate(isoString)
// Converts an ISO date string to a readable format.
//
// Example: '2024-01-15T10:30:00.000Z' → 'Jan 15, 2024, 10:30 AM'
// PHP analogy: date('M j, Y, g:i A', strtotime($isoString))
// ─────────────────────────────────────────────────────────────
function formatDate(isoString) {
  if (!isoString) return 'Unknown date';

  // TODO: Create a Date object from isoString
  // TODO: Return a formatted string using date.toLocaleString()
  //       Hint: use locale 'en-MY' with options:
  //         { year: 'numeric', month: 'short', day: 'numeric',
  //           hour: '2-digit', minute: '2-digit' }
}

// ─────────────────────────────────────────────────────────────
// getFormLabel(formType)
// Converts a form type key to a human-readable label with emoji.
// ─────────────────────────────────────────────────────────────
function getFormLabel(formType) {
  var labels = {
    'leave-application':   '🏖️ Leave Application',
    'maintenance-request': '🔧 Maintenance Request'
  };

  return labels[formType] || formType;
}
