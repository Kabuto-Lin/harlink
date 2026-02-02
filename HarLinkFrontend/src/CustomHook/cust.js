const BASEURL = import.meta.env.VITE_BASEURL;
const token = localStorage.getItem('token');

/**
 * QuOther object
 * @typedef {Object} DeltaQuOther
 * @property {string} name -
 * @property {Object} oldRow -
 * @returns {DeltaQuOther}
 */
export var newDeltaQuOther = () => {
  var l_d = {
    name: '',
    oldRow: {},
  };

  return l_d;
};

export const doQuOther = async (progNo, postData) => {
  const url = BASEURL + `/api/api${progNo}/QuOther`;

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const options = {
    method: 'POST',
    headers,
    body: JSON.stringify(postData), // 將 postData 轉換為 JSON 字串
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      response.status === 401 && window.location.assign('/login');
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const responseData = await response.json();
    return responseData;
  } catch (error) {
    throw new Error(`Failed to fetch data: ${error.message}`);
  }
};
