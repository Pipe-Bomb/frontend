import { ConfigNode } from "@/components/config-node/config-node.component";
import { IconButton } from "@/components/icon-button/icon-button";
import { PluginConfigUpdateDtoValues } from "@api";
import { PluginConfig } from "@api";
import { IconDeviceFloppy } from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import styles from "./root.config-node.module.scss";

const valuesEqual = (a: unknown, b: unknown) => {
	if (Array.isArray(a) && Array.isArray(b)) {
		return (
			a.length === b.length && a.every((value, index) => value === b[index])
		);
	}
	return a === b;
};

interface Props {
	config: PluginConfig;
	pluginId: string;
	userConfigId: string | null;
	onSave: (values: PluginConfigUpdateDtoValues) => void;
	canEdit?: boolean;
	onChange: (config: PluginConfig) => void;
	isSaving?: boolean;
}

export function RootConfigNode({
	config,
	onSave,
	canEdit,
	pluginId,
	userConfigId,
	onChange,
	isSaving,
}: Props) {
	const [actionKey, setActionKey] = useState<{} | null>();

	const defaultValues = useMemo(() => {
		const values: Record<string, any> = {};
		const evaluate = (node: PluginConfig["node"]) => {
			switch (node.type) {
				case "section":
					for (const child of node.children) {
						evaluate(child);
					}
					break;
				case "orderable":
					values[node.id] = node.children.map((child) => child.orderableId);
					for (const child of node.children) {
						evaluate(child.child);
					}
					break;
				case "search":
					if (node.results) {
						evaluate(node.results);
					}
					break;
				case "text":
					values[node.id] = node.value;
					break;
				case "checkbox":
					values[node.id] = node.checked;
					break;
			}
		};
		evaluate(config.node);
		return values;
	}, [config]);

	const [values, setValues] = useState<Record<string, any>>({});
	const hasChanges = useMemo(() => {
		for (const [key, value] of Object.entries(values)) {
			if (!(key in defaultValues) || !valuesEqual(defaultValues[key], value)) {
				return true;
			}
		}
		return false;
	}, [defaultValues, values]);

	useEffect(() => {
		setValues(defaultValues);
	}, [defaultValues]);

	return (
		<div className={styles.container}>
			<div className={styles.settings}>
				<ConfigNode
					node={config.node}
					pluginId={pluginId}
					userConfigId={userConfigId}
					onChange={(id, value) =>
						setValues((values) => ({ ...values, [id]: value }))
					}
					disabled={!canEdit || !!actionKey}
					onAction={() => {
						const actionKey = {};
						setActionKey(actionKey);

						return (config) => {
							setActionKey((current) => {
								if (current === actionKey) {
									return null;
								}
								return current;
							});
							if (config) {
								onChange(config);
							}
						};
					}}
				/>
			</div>

			{canEdit && (
				<div className={styles.saveContainer}>
					<span className={styles.saveMessage}>
						{hasChanges ? "Changes not saved" : "No changes"}
					</span>
					<IconButton
						icon={IconDeviceFloppy}
						iconSource="tabler"
						style={hasChanges ? "background" : "simple"}
						onClick={() => onSave(values)}
						loading={isSaving}
					/>
				</div>
			)}
		</div>
	);
}
