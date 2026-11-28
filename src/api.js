export function normalizeUrl(value) {
    const url = new URL(value.trim());

    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Укажите HTTP или HTTPS адрес");
    }

    if (url.search || url.hash || url.username || url.password) {
        throw new Error("Некорректный адрес сервера");
    }

    return url.href.replace(/\/+$/, "");
}

export function createApi(serverUrl) {
    const baseUrl = normalizeUrl(serverUrl);

    async function request(path, options = {}) {
        const response = await fetch(baseUrl + path, options);

        if (!response.ok) {
            const data = await response.json().catch(() => null);

            throw new Error(
                typeof data?.detail === "string"
                    ? data.detail
                    : `Ошибка HTTP ${response.status}`
            );
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    function jsonRequest(method, data) {
        return {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        };
    }

    return {
        health() {
            return request("/health");
        },

        getWords(query = "") {
            return request(
                "/api/words?q=" + encodeURIComponent(query)
            );
        },

        createWord(data) {
            return request(
                "/api/words",
                jsonRequest("POST", data)
            );
        },

        updateWord(id, data) {
            return request(
                `/api/words/${id}`,
                jsonRequest("PUT", data)
            );
        },

        deleteWord(id) {
            return request(`/api/words/${id}`, {
                method: "DELETE"
            });
        }
    };
}
