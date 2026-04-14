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
  // Load existing submissions (or start with an empty array)
  var submissions = getAllSubmissions();

  // Build the new submission record
  var newSubmission = {
    // Use current timestamp as a unique ID
    // Date.now() returns milliseconds since 1970-01-01
    id:          'submit_' + Date.now(),

    formType:    formType,

    // toISOString() gives a standard date-time string: "2024-01-15T10:30:00.000Z"
    submittedAt: new Date().toISOString(),

    status:      'pending',

    // The actual form field values
    data: data
  };

  // Add the new submission to the front of the array (newest first)
  submissions.unshift(newSubmission);

  // Save the updated array back to localStorage
  // localStorage can only store strings, so we convert to JSON
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));

  console.log('[Storage] Saved submission:', newSubmission.id);

  return newSubmission;
}

// ─────────────────────────────────────────────────────────────
// getAllSubmissions()
// Returns all saved submissions as an array.
// Returns an empty array [] if nothing is saved yet.
// ─────────────────────────────────────────────────────────────
function getAllSubmissions() {
  // localStorage.getItem() returns null if the key doesn't exist
  var raw = localStorage.getItem(STORAGE_KEY);

  // If nothing stored yet, return an empty array
  if (!raw) return [];

  // Parse the JSON string back into a JavaScript array
  // JSON.parse can throw an error if data is corrupt — wrap in try/catch
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('[Storage] Could not parse submissions:', e);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
// getSubmissionsByType(formType)
// Returns only submissions of a specific form type.
//
// Example: getSubmissionsByType('leave-application')
// ─────────────────────────────────────────────────────────────
function getSubmissionsByType(formType) {
  var all = getAllSubmissions();

  // Array.filter() is like PHP's array_filter()
  // It returns only items where the callback returns true
  return all.filter(function (submission) {
    return submission.formType === formType;
  });
}

// ─────────────────────────────────────────────────────────────
// deleteSubmission(id)
// Removes a submission by its ID.
// ─────────────────────────────────────────────────────────────
function deleteSubmission(id) {
  var submissions = getAllSubmissions();

  // Array.filter() keeps all items EXCEPT the one with matching id
  var updated = submissions.filter(function (submission) {
    return submission.id !== id;
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  console.log('[Storage] Deleted submission:', id);
}

// ─────────────────────────────────────────────────────────────
// clearAllSubmissions()
// Removes ALL submissions. Use with caution!
// ─────────────────────────────────────────────────────────────
function clearAllSubmissions() {
  localStorage.removeItem(STORAGE_KEY);
  console.log('[Storage] All submissions cleared.');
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

  var date = new Date(isoString);

  // toLocaleString() formats the date for the user's locale (language/region)
  return date.toLocaleString('en-MY', {
    year:   'numeric',
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit'
  });
}

// ─────────────────────────────────────────────────────────────
// getFormLabel(formType)
// Converts a form type key to a human-readable label.
// ─────────────────────────────────────────────────────────────
function getFormLabel(formType) {
  var labels = {
    'leave-application':  '🏖️ Leave Application',
    'maintenance-request': '🔧 Maintenance Request'
  };

  // Return the label, or the raw formType if not found
  return labels[formType] || formType;
}
