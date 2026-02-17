import axios from "axios";

const getApiBaseUrl = () => {
  const { protocol, hostname, port, pathname } = window.location;

  // Build base (handles localhost:8080, production, etc.)
  const base = `${protocol}//${hostname}${port ? `:${port}` : ""}`;

  console.log("baseUrl:", base);
  console.log("pathname:", pathname);

  // Check if URL contains /Sentlysis
  if (pathname.toLowerCase().includes("/sentlysis")) {
    return `${base}/Sentlysis/WebService/`;
  }

  return `${base}/WebService/`;
};


const API_BASE_URL = getApiBaseUrl();
//const API_BASE_URL = 'http://localhost:8080/Sentlysis/WebService/';

export const useAxiosGetCall = () => {
  const token = sessionStorage.getItem("authToken");

  const getAxiosPostCall = async (url, data) => {
    try {
      const headers = {
        "Content-Type": "application/json",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
        authToken: token,
      };

      const response = await axios.post(
        `${API_BASE_URL}${url}`,
        data,
        { headers }
      );

      return response.data;
    } catch (error) {
      console.error("Axios POST Error:", error);
      throw error;
    }
  };

  return { getAxiosPostCall };
};
