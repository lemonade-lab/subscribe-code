import { getConfig, getConfigValue } from "alemonjs";
import crypto from "crypto";
import { createRequire } from "module";

// src/models/config.ts
const require = createRequire(import.meta.url);
const alemonjsCodeVersion = require("../../package.json").version;
const appName = require("../../package.json").name;
/**
* 获取配置文件指定顶层内容：alemonjs-code
*/
const getCodeConfig = () => {
	return (getConfigValue() || {})[appName] || {};
};
/**
*
* @param key
* @param value
*/
const setCodeConfig = (key, value) => {
	const config = getConfig();
	const val = config.value;
	if (!val[appName]) val[appName] = {};
	val[appName][key] = value;
	config.saveValue(val);
};
function matches(entries, id) {
	if (Array.isArray(entries)) return entries.includes(id);
	return Object.hasOwn(entries, id) && entries[id] === true;
}
function isCodeMaster(userKey, userId) {
	const value = getCodeConfig() || {};
	const masterKey = value?.master_key || [];
	const masterUserId = value?.master_id || [];
	return matches(masterKey, userKey) || matches(masterUserId, userId);
}
function addCodeMaster(userKey) {
	const config = getConfig();
	const val = config.value;
	const keyName = "master_key";
	if (!val[appName]) val[appName] = {};
	if (!val[appName][keyName]) val[appName][keyName] = [];
	if (!val[appName][keyName].includes(userKey)) {
		val[appName][keyName].push(userKey);
		config.saveValue(val);
	}
}
function removeCodeMaster(userKey) {
	const config = getConfig();
	const val = config.value;
	if (val[appName]?.master_key) {
		val[appName].master_key = val[appName].master_key.filter((key) => key !== userKey);
		config.saveValue(val);
	}
}
function isWhiteUser(userKey) {
	return ((getCodeConfig() || {})?.white_key || []).includes(userKey);
}
function addWhiteUser(userKey) {
	const config = getConfig();
	const val = config.value;
	const keyName = "white_key";
	if (!val[appName]) val[appName] = {};
	if (!val[appName][keyName]) val[appName][keyName] = [];
	if (!val[appName][keyName].includes(userKey)) {
		val[appName][keyName].push(userKey);
		config.saveValue(val);
	}
}
function removeWhiteUser(userKey) {
	const config = getConfig();
	const val = config.value;
	if (val[appName]?.white_key) {
		val[appName].white_key = val[appName].white_key.filter((key) => key !== userKey);
		config.saveValue(val);
	}
}
function isMaster(userKey, userId) {
	const value = getConfigValue() || {};
	const masterKey = value?.master_key || [];
	const masterUserId = value?.master_id || [];
	return matches(masterKey, userKey) || matches(masterUserId, userId);
}
/**
* 带密SHA256数据摘要
* @param key
* @param data
* @returns
*/
const keyHashData = (key, data) => {
	return crypto.createHmac("sha256", key).update(data).digest("hex");
};
/**
* 添加绑定群聊的异常警告推送token
* @param alertTokenItem
*/
function addAlertToken(alertTokenItem) {
	const config = getConfig();
	const val = config.value;
	const keyName = "alert_token";
	if (!val[appName]) val[appName] = {};
	if (!val[appName][keyName]) val[appName][keyName] = [];
	if (!val[appName][keyName].some((item) => item.chatId === alertTokenItem.chatId && item.type === alertTokenItem.type)) {
		val[appName][keyName].push(alertTokenItem);
		config.saveValue(val);
		return true;
	} else return false;
}
/**
* 获取所有启用了异常警告推送的聊天ID列表
* @returns 包含两种类型聊天ID的映射对象
*/
function listAlertChats() {
	const val = getConfig().value;
	const keyName = "alert_token";
	const result = {
		"message.create": [],
		"private.message.create": []
	};
	if (!val[appName]?.[keyName]) return result;
	val[appName][keyName].forEach((item) => {
		if (item.type === "message.create") result["message.create"].push(item.chatId);
		else if (item.type === "private.message.create") result["private.message.create"].push(item.chatId);
	});
	return result;
}
function isAlertChat(chatId, type) {
	return listAlertChats()[type].includes(chatId);
}
/**
* 删除绑定群聊的异常警告推送token
* @param alertTokenItem 需要删除的token项
*/
function removeAlertToken(alertTokenItem) {
	const config = getConfig();
	const val = config.value;
	const keyName = "alert_token";
	if (!val[appName]?.[keyName]) return false;
	const filteredTokens = val[appName][keyName].filter((item) => !(item.chatId === alertTokenItem.chatId && item.token === alertTokenItem.token));
	if (val[appName][keyName] === filteredTokens) return false;
	val[appName][keyName] = filteredTokens;
	config.saveValue(val);
	return true;
}
/**
* 删除群聊的异常警告推送
* @param alertChatIdItem 需要删除的本群id
*/
function removeAlertChat(alertChatIdItem) {
	const config = getConfig();
	const val = config.value;
	const keyName = "alert_token";
	if (!val[appName]?.[keyName]) return false;
	const filteredTokens = val[appName][keyName].filter((item) => !(item.chatId === alertChatIdItem.chatId && item.type === alertChatIdItem.type));
	if (val[appName][keyName] === filteredTokens) return false;
	val[appName][keyName] = filteredTokens;
	config.saveValue(val);
	return true;
}
/**
* 添加绑定仓库的action token（增量更新版）
* @param actionTokenItem
*/
function addActionToken(actionTokenItem) {
	const config = getConfig();
	const val = config.value;
	const keyName = "action_token";
	if (!val[appName]) val[appName] = {};
	if (!val[appName][keyName]) val[appName][keyName] = [];
	const existingIndex = val[appName][keyName].findIndex((item) => item.userRepoName === actionTokenItem.userRepoName && item.token === actionTokenItem.token);
	if (existingIndex > -1) {
		const existingWorkflows = [...val[appName][keyName][existingIndex].workflows];
		actionTokenItem.workflows.forEach((newWorkflow) => {
			const workflowIndex = existingWorkflows.findIndex((w) => w.branch === newWorkflow.branch);
			if (workflowIndex > -1) existingWorkflows[workflowIndex] = newWorkflow;
			else existingWorkflows.push(newWorkflow);
		});
		val[appName][keyName][existingIndex].workflows = existingWorkflows;
	} else val[appName][keyName].push(actionTokenItem);
	config.saveValue(val);
	return true;
}
/**
* 删除绑定仓库的action token（支持分支级删除）
* @param actionTokenItem 包含userRepoName和可选branch参数
*/
function removeActionToken(actionTokenItem) {
	const config = getConfig();
	const val = config.value;
	const keyName = "action_token";
	if (!val[appName]?.[keyName]) return false;
	if (actionTokenItem.branch) {
		const index = val[appName][keyName].findIndex((item) => item.userRepoName === actionTokenItem.userRepoName);
		if (index > -1) {
			val[appName][keyName][index].workflows = val[appName][keyName][index].workflows.filter((w) => w.branch !== actionTokenItem.branch);
			if (val[appName][keyName][index].workflows.length === 0) val[appName][keyName].splice(index, 1);
			config.saveValue(val);
			return true;
		}
		return false;
	}
	const filteredTokens = val[appName][keyName].filter((item) => item.userRepoName !== actionTokenItem.userRepoName);
	if (filteredTokens.length === val[appName][keyName].length) return false;
	val[appName][keyName] = filteredTokens;
	config.saveValue(val);
	return true;
}
/**
* 获取仓库的action token
* @param actionTokenItem 包含userRepoName的对象
* @returns token字符串或false（如果未找到）
*/
function getRepoActionToken(actionTokenItem) {
	const val = getConfig().value;
	const keyName = "action_token";
	if (!val[appName]?.[keyName]) return false;
	const exists = val[appName][keyName].find((item) => item.userRepoName === actionTokenItem.userRepoName);
	return exists ? exists.token : false;
}
/**
* 获取仓库的workflows列表数据
* @param actionTokenItem 包含userRepoName的对象
* @returns workflows列表数据或false（如果未找到）
*/
function getRepoWorkflowsData(actionTokenItem) {
	const val = getConfig().value;
	const keyName = "action_token";
	if (!val[appName]?.[keyName]) return false;
	const exists = val[appName][keyName].find((item) => item.userRepoName === actionTokenItem.userRepoName);
	return exists ? exists.workflows : false;
}

export { addActionToken, addAlertToken, addCodeMaster, addWhiteUser, alemonjsCodeVersion, appName, getCodeConfig, getRepoActionToken, getRepoWorkflowsData, isAlertChat, isCodeMaster, isMaster, isWhiteUser, keyHashData, listAlertChats, removeActionToken, removeAlertChat, removeAlertToken, removeCodeMaster, removeWhiteUser, setCodeConfig };