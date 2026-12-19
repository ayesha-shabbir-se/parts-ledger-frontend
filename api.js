// All backend calls go through this helper (it adds the login token automatically)
const API = "http://localhost:3000";

const request = async (path, method = "GET", body) => {
    const token = localStorage.getItem("token");

    const response = await fetch(API + path, {
        method: method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {})
        },
        body: body ? JSON.stringify(body) : undefined
    });

    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        data = text;
    }

    if (!response.ok) {
        throw new Error(typeof data === "string" && data ? data : "Request failed");
    }

    return data;
};

export default request;
