import vPlatform, { selects } from "../index.js";
import Help from "../../img/src/views/XHelp.js";
import config_default from "./config.js";
import { Image, Text, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/help/res.ts
const regular = /^(!|！|\/)?code(s|u|m)?(-help|h|-h)$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const pic = await renderComponentIsHtmlToBuffer(Help, { data: config_default }).catch(() => null);
	if (pic) message.send(format(Image(pic)));
	else message.send(format(Text("无法生成帮助图片，请稍后再试")));
});
var res_default = onResponse(selects, [vPlatform.current, res.current]);

export { res_default as default, regular };