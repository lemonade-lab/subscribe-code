import { Text, sendToChannel, sendToUser } from "alemonjs";

// src/models/github.push.api.ts
function sendMessage(chatType, chatId, message) {
	const data = format(Text(message));
	const map = {
		"message.create": sendToChannel,
		"private.message.create": sendToUser
	};
	if (!map[chatType]) throw new Error(`Unsupported chat type: ${chatType}`);
	map[chatType](chatId, data);
}

export { sendMessage };