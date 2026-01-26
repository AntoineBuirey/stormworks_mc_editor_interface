

export interface Position {
    x: number;
    y: number;
    z: number;
}

export interface Node {
    label: string;
    description: string;
    position: Position;
    mode: number;
    type: number;
}

export interface NodeBinding {
    id: number;
    component_id: number;
    node: Node;
}

export interface Nodes {
    [key: number]: NodeBinding;
}
