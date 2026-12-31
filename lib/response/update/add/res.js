import vPlatform, { selects } from "../../index.js";
import { add, findByRepoAndChatId } from "../../../models/code.data.js";
import { isCodeMaster, isMaster, isWhiteUser } from "../../../models/config.js";
import { Text, useMessage } from "alemonjs";

// src/response/update/add/res.ts
const regular = /^(\/code|!|！)\s+add\s+(-g\s+)?(https?:\/\/)?(www\.)?(github\.com\/)?([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)(\s+-g)?(\s|$)/;
const extractRepoParts = (text) => {
	const match = text.trim().match(/(?:https?:\/\/(?:www\.)?(github\.com)\/)?([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/);
	if (!match) return null;
	return {
		origin: match[1] || "github.com",
		belong: match[2],
		name: match[3]
	};
};
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	if (e.name === "message.create") {
		if (!isMaster(e.UserKey, e.UserId) && !e.IsMaster && !isCodeMaster(e.UserKey, e.UserId)) {
			message.send(format(Text("你没有权限执行此操作")));
			return;
		}
		const repo = extractRepoParts(e.MessageText);
		if (!repo) {
			message.send(format(Text("请输入正确的GitHub仓库地址")));
			return;
		}
		if (await findByRepoAndChatId(repo.origin, repo.belong, repo.name, "g", e.SpaceId)) {
			message.send(format(Text(`该群聊已经订阅过该仓库：${repo.belong}/${repo.name}`)));
			return;
		}
		await add(repo.origin, repo.belong, repo.name, "g", e.SpaceId);
		message.send(format(Text(`订阅成功：${repo.belong}/${repo.name}`)));
		return;
	}
	if (e.name === "private.message.create") {
		if (!isMaster(e.UserKey, e.UserId) && !e.IsMaster && !isCodeMaster(e.UserKey, e.UserId) && !isWhiteUser(e.UserKey)) {
			message.send(format(Text("你没有权限执行此操作")));
			return;
		}
		const repo = extractRepoParts(e.MessageText);
		if (!repo) return;
		if (await findByRepoAndChatId(repo.origin, repo.belong, repo.name, "w", e.OpenId)) {
			message.send(format(Text(`你已经订阅过该仓库：${repo.belong}/${repo.name}`)));
			return;
		}
		await add(repo.origin, repo.belong, repo.name, "w", e.OpenId);
		message.send(format(Text(`订阅成功：${repo.belong}/${repo.name}`)));
	}
});
var res_default = onResponse(selects, [vPlatform.current, res.current]);

export { res_default as default, regular };