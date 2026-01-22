

export interface Position {
    x: number;
    y: number;
}

export interface Node {
    label: string;
    description: string;
    position: Position;
}

export interface NodeBinding {
    id: number;
    component_id: number;
    node: Node;
}

export interface Nodes {
    [key: number]: NodeBinding;
}
