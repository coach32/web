// NCB calls flow through the backend proxy — secret key never ships to the browser.
const NCB_CONFIG = {
  conversationId: 'chat-2cc25092-208a-44de-85a7-a83614718cbb',
  proxyBase: 'https://rmvzorxcl35mttidiexhtp5g2m0hpsqo.lambda-url.us-east-2.on.aws',
  instance: '48604_cardboard_kings_v1',
};

// ABSOLUTE RULE: every NCB proxy request MUST carry ?Instance=<instance>.
function buildProxyUrl(path) {
  const url = new URL(path, NCB_CONFIG.proxyBase);
  url.searchParams.set('Instance', NCB_CONFIG.instance);
  return url.toString();
}

// All helpers return a uniform envelope: { status, data, ... }.
async function ncbRequest(url, options = {}) {
  try {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      // 401 Unauthorized handling - trigger session clear if needed
      if (res.status === 401 && !url.includes('/auth/get-session')) {
        window.dispatchEvent(new CustomEvent('ncb-unauthorized'));
      }
      return { 
        status: 'error', 
        data: null, 
        error: body?.message || body?.error || `HTTP ${res.status}`, 
        httpStatus: res.status 
      };
    }
    if (body && typeof body === 'object' && !Array.isArray(body) && typeof body.status === 'string' && 'data' in body) {
      return body;
    }
    return { status: 'success', data: body };
  } catch (err) {
    return { status: 'error', data: null, error: err?.message || 'Network error' };
  }
}

export async function authFetch(path, options = {}) {
  return ncbRequest(buildProxyUrl(`/auth/${path}`), options);
}

export async function dataFetch(path, options = {}) {
  return ncbRequest(buildProxyUrl(`/data/${path}`), options);
}

export async function publicDataFetch(path, options = {}) {
  return ncbRequest(buildProxyUrl(`/public-data/${path}`), options);
}

// Helper for file uploads with validation
export async function fileUpload(file) {
  // Client-side validation before sending to proxy
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { status: 'error', error: 'Invalid file type. Only JPEG, PNG, and WEBP are allowed.' };
  }

  if (file.size > MAX_SIZE) {
    return { status: 'error', error: 'File too large. Maximum size is 5MB.' };
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('filename', file.name);
  formData.append('contentType', file.type);

  const url = buildProxyUrl('/storage/upload');
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      body: formData,
      // No Content-Type header for FormData, browser sets it with boundary
    });
    
    const body = await res.json();
    if (!res.ok) return { status: 'error', error: body.message || 'Upload failed' };
    return { status: 'success', data: body };
  } catch (err) {
    return { status: 'error', error: 'Network error during upload' };
  }
}