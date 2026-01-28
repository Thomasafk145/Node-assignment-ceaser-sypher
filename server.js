const express = require("express");
const fs = require("fs/promises");

const app = express();
const PORT = 3000;

app.use(express.json());

let messages = [];

async function loadMessages() {
  const data = await fs.readFile("messages.json", "utf-8");
  messages = JSON.parse(data);
}

loadMessages();

function caesarShift(text, shift, mode) {
  if (mode === "decrypt") {
    shift = -shift;
  }
  return text
    .split("")
    .map((char) => {
      if (char >= "a" && char <= "z") {
        let code = char.charCodeAt(0) - 97;
        let shifted = (code + shift) % 26;
        if (shifted < 0) shifted += 26;
        return String.fromCharCode(shifted + 97);
      }
      return char;
    })
    .join("");
}

app.get("/messages", (req, res) => {
  const { title, shift } = req.query;
  if (!title) {
    return res.json(messages);
  }
  const found = messages.find((m) => m.title === title);
  if (!found) {
    return res.json({ error: "No message found for that title." });
  }
  if (shift !== undefined) {
    const numShift = Number(shift);
    if (Number.isNaN(numShift)) {
      return res.json({ error: "Shift must be a valid integer." });
    }
    return res.json({
      title: found.title,
      message: caesarShift(found.message, numShift, "decrypt"),
    });
  }
  res.json(found);
});

app.post("/messages", async (req, res) => {
  const { title, message, shift } = req.body;
  if (
    typeof title !== "string" ||
    typeof message !== "string" ||
    !Number.isInteger(shift) ||
    title.trim() === "" ||
    message.trim() === ""
  ) {
    return res.json({
      success: false,
      error: "title, message, and shift are required.",
    });
  }
  const encrypted = caesarShift(message, shift, "encrypt");
  messages.push({ title, message: encrypted });
  await fs.writeFile("messages.json", JSON.stringify(messages, null, 2));
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
