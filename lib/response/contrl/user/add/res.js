import vPlatform, { selects } from "../../../index.js";
import { addWhiteUser, isCodeMaster, isMaster, isWhiteUser } from "../../../../models/config.js";
import { ResultCode, Text, useMention, useMessage } from "alemonjs";

// src/response/contrl/user/add/res.ts
const regular = /^(\/code|!|！)u\s+add/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	if (!isMaster(e.UserKey, e.UserId) && !e.IsMaster && !isCodeMaster(e.UserKey, e.UserId)) {
		message.send(format(Text("你没有权限执行此操作")));
		return;
	}
	const [mention] = useMention(e);
	const user = await mention.findOne();
	if (!user || user?.code !== ResultCode.Ok) {
		message.send(format(Text("未找到用户信息")));
		return;
	}
	const userKey = user.data?.UserKey;
	if (!userKey) {
		message.send(format(Text("未找到用户Key")));
		return;
	}
	if (isWhiteUser(userKey)) {
		message.send(format(Text("该用户已在白名单中")));
		return;
	}
	addWhiteUser(userKey);
	message.send(format(Text("已添加该用户为白名单用户")));
});
var res_default = onResponse(selects, [vPlatform.current, res.current]);

export { res_default as default, regular };