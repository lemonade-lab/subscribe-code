import { addActionToken, isMaster } from "../../../../models/config.js";
import vPlatform, { selects } from "../../../index.js";
import { Text, useMessage } from "alemonjs";

// src/response/github/action/add/res.ts
const regular = /^(\/code)m\s+(-ga|ga)\s+add\s+([a-zA-Z0-9_-]{1,39}\/[a-zA-Z0-9._-]{1,39}\s*(:|：)\s*[a-zA-Z0-9_-]\s*(:|：)\s*[a-zA-Z0-9_-]\s*(:|：)\s*[a-zA-Z0-9_]{40})?$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	if (!isMaster(e.UserKey, e.UserId) && !e.IsMaster) {
		await message.send(format(Text("你没有权限执行此操作")));
		return;
	}
	if (e.name === "private.message.create") {
		const match = e.MessageText.match(regular);
		if (match?.[3]) {
			const parts = match[3].split(/[:：]/);
			const userRepoName = parts[0].trim();
			const branch = parts[1].trim();
			const workflowFileName = parts[2].trim();
			const token = parts[3].trim();
			const selectsWorkFlows = (await fetch(`https://api.github.com/repos/${userRepoName}/actions/workflows`, {
				method: "GET",
				headers: {
					Authorization: `token ${token}`,
					Accept: "application/vnd.github.v3+json",
					"Content-Type": "application/json"
				}
			}).then((res) => res.json()))?.workflows.find((item) => item.path.includes(workflowFileName));
			const workflows = {
				name: selectsWorkFlows.name,
				branch,
				pathFile: selectsWorkFlows.path.replace(/.github\/workflows\//g, ""),
				url: selectsWorkFlows.url
			};
			if (addActionToken({
				userRepoName,
				token,
				workflows: [workflows]
			})) {
				logger.info(`Github Action REST API已设置：\nuserRepoName: ${userRepoName}\nToken: ${token}`);
				await message.send(format(Text(`Github Action REST API已设置：\nuserRepoName: ${userRepoName}\nToken: ${token}`)));
			} else await message.send(format(Text("Github Action REST API设置失败，已存在此仓库设置，如需修改请先删除原有设置")));
		} else await message.send(format(Text("请输入正确的格式：/code -ga add <userName>/<RepoName>:<token>")));
	} else if (e.name === "message.create") await message.send(format(Text("请私聊执行设置 /code -ga add <userName>/<RepoName>:<token>")));
});
var res_default = onResponse(selects, [vPlatform.current, res.current]);

export { res_default as default, regular };