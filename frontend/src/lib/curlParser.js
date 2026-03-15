/**
 * Parse curl command and extract API configuration
 */

export function parseCurl(curlCommand) {
  try {
    // Clean up the command
    let cmd = curlCommand.trim();
    
    // Remove 'curl' from the beginning
    cmd = cmd.replace(/^curl\s+/i, '');
    
    // Remove line continuations (backslashes) and normalize whitespace
    cmd = cmd.replace(/\\\s*\n\s*/g, ' ').replace(/\s+/g, ' ');
    
    // Initialize result
    const result = {
      url: '',
      method: 'GET',
      headers: {},
      body: null
    };

    // Extract URL - can be first argument (no flag) or with --url/--location
    // Try to find URL without flag first (Chrome style)
    let urlMatch = cmd.match(/^['"]([^'"]+)['"]/);
    if (urlMatch) {
      result.url = urlMatch[1];
      cmd = cmd.replace(urlMatch[0], '');
    } else {
      // Try with --url or --location flag (Postman style)
      urlMatch = cmd.match(/(?:--url|--location)\s+['"]?([^'"\s]+)['"]?/);
      if (urlMatch) {
        result.url = urlMatch[1];
        cmd = cmd.replace(urlMatch[0], '');
      } else {
        // Try without quotes (simple URL)
        urlMatch = cmd.match(/^([^\s-]+)/);
        if (urlMatch && urlMatch[1].startsWith('http')) {
          result.url = urlMatch[1];
          cmd = cmd.replace(urlMatch[0], '');
        }
      }
    }

    // Extract method (-X or --request)
    const methodMatch = cmd.match(/(?:-X|--request)\s+['"]?([A-Z]+)['"]?/i);
    if (methodMatch) {
      result.method = methodMatch[1].toUpperCase();
    }

    // Extract headers (-H or --header)
    // Match both quoted and unquoted headers
    const headerRegex = /(?:-H|--header)\s+['"]([^'"]+)['"]/g;
    let headerMatch;
    while ((headerMatch = headerRegex.exec(cmd)) !== null) {
      const header = headerMatch[1];
      const colonIndex = header.indexOf(':');
      if (colonIndex > 0) {
        const key = header.substring(0, colonIndex).trim();
        const value = header.substring(colonIndex + 1).trim();
        result.headers[key] = value;
      }
    }

    // Extract body data (-d, --data, --data-raw, --data-binary)
    // Handle multi-line data with quotes
    // Look for data between matching quotes, handling newlines inside
    let dataMatch = cmd.match(/(?:-d|--data|--data-raw|--data-binary)\s+'([^']*(?:\n[^']*)*)'(?:\s|$)/);
    if (!dataMatch) {
      // Try with double quotes
      dataMatch = cmd.match(/(?:-d|--data|--data-raw|--data-binary)\s+"([^"]*(?:\n[^"]*)*)"(?:\s|$)/);
    }
    
    if (dataMatch) {
      let bodyString = dataMatch[1];
      
      // Clean up the body string - preserve structure but normalize whitespace
      bodyString = bodyString.trim();
      
      // Try to parse as JSON
      try {
        result.body = JSON.parse(bodyString);
      } catch (e) {
        // If not JSON, store as string (might be form data)
        result.body = bodyString;
      }
      
      // If a body is present and method is still GET, change to POST
      if (result.method === 'GET') {
        result.method = 'POST';
      }
    }

    return result;
  } catch (error) {
    throw new Error('Failed to parse curl command: ' + error.message);
  }
}

/**
 * Validate if string looks like a curl command
 */
export function isCurlCommand(str) {
  return /^\s*curl\s+/i.test(str.trim());
}

/**
 * Format headers object to JSON string
 */
export function formatHeaders(headers) {
  if (!headers || Object.keys(headers).length === 0) {
    return '';
  }
  return JSON.stringify(headers, null, 2);
}

/**
 * Format body to JSON string
 */
export function formatBody(body) {
  if (!body) {
    return '';
  }
  if (typeof body === 'string') {
    return body;
  }
  return JSON.stringify(body, null, 2);
}
