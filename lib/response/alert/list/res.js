import { isCodeMaster, isMaster, listAlertChats } from "../../../models/config.js";
import vPlatform, { selects } from "../../index.js";
import { Text, useMessage } from "alemonjs";

// src/response/alert/list/res.ts
const regular = /^(\/code|!|！)u\s+(-al|al)\s+(list|l)/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	if (!isMaster(e.UserKey, e.UserId) && !e.IsMaster && !isCodeMaster(e.UserKey, e.UserId)) {
		await message.send(format(Text("你没有权限执行此操作")));
		return;
	}
	const allAlertData = listAlertChats();
	const privateAlertData = allAlertData["private.message.create"];
	const publicAlertData = allAlertData["message.create"];
	if (privateAlertData.length === 0 && publicAlertData.length === 0) await message.send(format(Text("没有启用任何聊天的阿柠檬机器人异常警告推送")));
	const privateAlertMsg = privateAlertData.map((chatId) => `私聊推送：${chatId}`).join("\n");
	const publicAlertMsg = publicAlertData.map((chatId) => `群聊推送：${chatId}`).join("\n");
	const alertMsg = privateAlertMsg + "------------------\n" + publicAlertMsg;
	await message.send(format(Text(alertMsg)));
});
var res_default = onResponse(selects, [vPlatform.current, res.current]);

export { res_default as default, regular };