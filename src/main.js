import "./style.css";
import { createApi, normalizeUrl } from "./api.js";

const $ = (id) => document.getElementById(id);

let api = null;
let editingId = null;
let busy = false;

function element(tag, content = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = content;
    node.className = className;
    return node;
}

function showStatus(message, error = false) {
    $("status").textContent = message;
    $("status").className = error ? "error" : "success";
}

async function run(action) {
    if (busy) return;

    busy = true;

    try {
        await action();
    } catch (error) {
        showStatus(error.message, true);
    } finally {
        busy = false;
    }
}

function requireApi() {
    if (!api) {
        throw new Error("Сначала подключитесь к серверу");
    }

    return api;
}

function addExample(spanish = "", russian = "") {
    const row = element("div", "", "example-form");

    const es = element("input");
    es.placeholder = "Пример на испанском";
    es.setAttribute("aria-label", es.placeholder);
    es.value = spanish;
    es.required = true;

    const ru = element("input");
    ru.placeholder = "Перевод примера";
    ru.setAttribute("aria-label", ru.placeholder);
    ru.value = russian;
    ru.required = true;

    const remove = element("button", "Удалить", "secondary");
    remove.type = "button";

    remove.addEventListener("click", () => {
        if (busy) return;

        if ($("examples").children.length > 1) {
            row.remove();
        } else {
            es.value = "";
            ru.value = "";
        }
    });

    row.append(es, ru, remove);
    $("examples").append(row);
}

function resetForm() {
    editingId = null;

    $("word-form").reset();
    $("editor-title").textContent = "Добавить слово";
    $("examples").replaceChildren();

    addExample();
}

function editWord(word) {
    if (busy) return;

    editingId = word.id;

    $("editor-title").textContent = "Редактировать слово";
    $("word").value = word.word;
    $("translation").value = word.translation;
    $("part-of-speech").value = word.part_of_speech;

    $("examples").replaceChildren();

    for (const example of word.examples) {
        addExample(example.spanish, example.russian);
    }

    $("editor").scrollIntoView({ behavior: "smooth" });
}

function renderWords(words) {
    const container = $("words");
    container.replaceChildren();

    if (words.length === 0) {
        container.append(element("p", "Слова не найдены"));
        return;
    }

    for (const word of words) {
        const card = element("article", "", "word-card");

        card.append(
            element("h3", word.word),
            element("p", word.part_of_speech, "muted"),
            element("p", word.translation, "translation")
        );

        for (const example of word.examples) {
            const block = element("div", "", "example");

            block.append(
                element("p", example.spanish),
                element("p", example.russian, "muted")
            );

            card.append(block);
        }

        const actions = element("div", "", "row");

        const edit = element("button", "Редактировать", "secondary");
        edit.addEventListener("click", () => editWord(word));

        const remove = element("button", "Удалить", "danger");

        remove.addEventListener("click", () => run(async () => {
            if (!window.confirm(`Удалить слово ${word.word}?`)) {
                return;
            }

            await requireApi().deleteWord(word.id);

            if (editingId === word.id) {
                resetForm();
            }

            await loadWords();
            showStatus("Слово удалено");
        }));

        actions.append(edit, remove);
        card.append(actions);
        container.append(card);
    }
}

async function loadWords() {
    const words = await requireApi().getWords(
        $("search").value.trim()
    );

    renderWords(words);
}

async function connect() {
    const address = normalizeUrl($("server-url").value);
    const candidate = createApi(address);

    await candidate.health();

    const words = await candidate.getWords(
        $("search").value.trim()
    );

    api = candidate;

    localStorage.setItem("serverUrl", address);

    $("server-url").value = address;
    resetForm();
    renderWords(words);

    showStatus("Сервер подключён");
}

$("connection-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(connect);
});

$("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(loadWords);
});

$("reset-search").addEventListener("click", () => {
    run(async () => {
        $("search").value = "";
        await loadWords();
    });
});

$("add-example").addEventListener("click", () => {
    if (!busy) addExample();
});

$("cancel-edit").addEventListener("click", () => {
    if (!busy) resetForm();
});

$("word-form").addEventListener("submit", (event) => {
    event.preventDefault();

    run(async () => {
        const server = requireApi();

        const examples = Array.from(
            $("examples").children
        ).map((row) => {
            const [es, ru] = row.querySelectorAll("input");

            return {
                spanish: es.value.trim(),
                russian: ru.value.trim()
            };
        });

        const data = {
            word: $("word").value.trim(),
            translation: $("translation").value.trim(),
            part_of_speech: $("part-of-speech").value.trim(),
            examples
        };

        if (editingId === null) {
            await server.createWord(data);
        } else {
            await server.updateWord(editingId, data);
        }

        resetForm();
        $("search").value = "";

        await loadWords();
        showStatus("Слово сохранено");
    });
});

resetForm();

const savedUrl = localStorage.getItem("serverUrl");

if (savedUrl) {
    $("server-url").value = savedUrl;
    run(connect);
} else {
    showStatus("Укажите адрес Backend и подключитесь");
}
