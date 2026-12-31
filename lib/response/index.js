import { Text, onSelects, useMessage } from "alemonjs";
import { platform } from "@alemonjs/discord";
import { platform as platform$1 } from "@alemonjs/kook";
import { platform as platform$2 } from "@alemonjs/onebot";

// src/response/index.ts
const selects = onSelects(["message.create", "private.message.create"]);
const vPlatform = onResponse(selects, (e) => {
	const [message] = useMessage(e);
	const checkPlatform = (r) => [
		platform$2,
		platform,
		platform$1,
		"testone"
	].includes(r);
	if (!checkPlatform(e.Platform)) {
		message.send(format(Text(`本仓库推送功能目前仅支持OneBot、Discord、Kook！${e.Platform}平台暂不支持`)));
		return;
	}
	return true;
});

export { vPlatform as default, selects };