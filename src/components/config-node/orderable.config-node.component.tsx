import { PluginConfig } from "@api";
import { ConfigNode } from "@/components/config-node/config-node.component";
import { IconGripVertical } from "@tabler/icons-react";
import { Reorder, useDragControls } from "framer-motion";
import { useEffect, useState } from "react";
import styles from "./orderable.config-node.module.scss";
import type {
	OrderableChildConfigNode,
	OrderableConfigNode as OrderableConfigNodeType,
} from "@api";

interface ItemProps {
	item: OrderableChildConfigNode;
	pluginId: string;
	userConfigId: string | null;
	onChange: (id: string, value: any) => void;
	disabled?: boolean;
	onAction: () => (config: PluginConfig | null) => void;
}

function OrderableItem({
	item,
	pluginId,
	userConfigId,
	onChange,
	disabled,
	onAction,
}: ItemProps) {
	const controls = useDragControls();

	return (
		<Reorder.Item
			value={item}
			dragListener={false}
			dragControls={controls}
			className={styles.item}
			whileDrag={{
				boxShadow: "0 5px 15px rgba(0,0,0,0.15)",
				opacity: 0.9,
			}}
		>
			<button
				type="button"
				className={styles.handle}
				aria-label="Reorder item"
				disabled={disabled}
				onPointerDown={(event) => {
					if (!disabled) {
						controls.start(event);
					}
				}}
			>
				<IconGripVertical size={18} strokeWidth={1.5} />
			</button>
			<div className={styles.content}>
				<ConfigNode
					node={item.child}
					pluginId={pluginId}
					userConfigId={userConfigId}
					onChange={onChange}
					disabled={disabled}
					onAction={onAction}
				/>
			</div>
		</Reorder.Item>
	);
}

interface Props {
	node: OrderableConfigNodeType;
	pluginId: string;
	userConfigId: string | null;
	onChange: (id: string, value: any) => void;
	disabled?: boolean;
	onAction: () => (config: PluginConfig | null) => void;
}

export function OrderableConfigNode({
	node,
	pluginId,
	userConfigId,
	onChange,
	disabled,
	onAction,
}: Props) {
	const [items, setItems] = useState(node.children);

	useEffect(() => {
		setItems(node.children);
	}, [node]);

	const handleReorder = (newItems: OrderableChildConfigNode[]) => {
		setItems(newItems);
		onChange(
			node.id,
			newItems.map((child) => child.orderableId),
		);
	};

	return (
		<Reorder.Group
			axis="y"
			values={items}
			onReorder={handleReorder}
			className={styles.container}
		>
			{items.map((item) => (
				<OrderableItem
					key={item.orderableId}
					item={item}
					pluginId={pluginId}
					userConfigId={userConfigId}
					onChange={onChange}
					disabled={disabled}
					onAction={onAction}
				/>
			))}
		</Reorder.Group>
	);
}
