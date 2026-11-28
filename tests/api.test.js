import {
    describe, it, expect, vi, afterEach
} from "vitest";

import {
    normalizeUrl, createApi
} from "../src/api.js";

afterEach(() => {
    vi.unstubAllGlobals();
});

function mockResponse(data, status = 200) {
    const fetchMock = vi.fn().mockResolvedValue({
        ok: status >= 200 && status < 300,
        status,
        json: async () => data
    });

    vi.stubGlobal("fetch", fetchMock);

    return fetchMock;
}

describe("Server URL", () => {
    it("removes trailing slash", () => {
        expect(normalizeUrl("http://localhost:8000/"))
            .toBe("http://localhost:8000");
    });

    it("removes surrounding whitespace", () => {
        expect(normalizeUrl(" http://localhost:8000 "))
            .toBe("http://localhost:8000");
    });

    it("rejects invalid URL", () => {
        expect(() => normalizeUrl("invalid")).toThrow();
    });

    it("rejects unsupported protocol", () => {
        expect(() => normalizeUrl("ftp://localhost"))
            .toThrow();
    });
});

describe("Dictionary API", () => {
    const api = createApi("http://localhost:8000");

    it("checks server health", async () => {
        const fetchMock = mockResponse({ status: "ok" });

        expect(await api.health()).toEqual({
            status: "ok"
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8000/health", {}
        );
    });

    it("loads words", async () => {
        const words = [{ id: 1, word: "hola" }];
        mockResponse(words);

        expect(await api.getWords()).toEqual(words);
    });

    it("encodes search query", async () => {
        const fetchMock = mockResponse([]);

        await api.getWords("добрый день");

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8000/api/words?q=" +
                encodeURIComponent("добрый день"),
            {}
        );
    });

    it("creates a word using POST", async () => {
        const word = { word: "hola" };
        const fetchMock = mockResponse(word, 201);

        await api.createWord(word);

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8000/api/words",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(word)
            }
        );
    });

    it("updates a word using PUT", async () => {
        const word = { word: "hola" };
        const fetchMock = mockResponse(word);

        await api.updateWord(1, word);

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8000/api/words/1",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(word)
            }
        );
    });

    it("deletes a word using DELETE", async () => {
        const fetchMock = mockResponse(null, 204);

        expect(await api.deleteWord(1)).toBeNull();

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8000/api/words/1",
            { method: "DELETE" }
        );
    });

    it("handles server errors", async () => {
        mockResponse({ detail: "Слово не найдено" }, 404);

        await expect(api.deleteWord(999))
            .rejects.toThrow("Слово не найдено");
    });
});
