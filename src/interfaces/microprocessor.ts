import { Nodes } from "./nodes";
import { Group } from "./group";
import { Icon } from "./icon";

export interface Microprocessor {
    name: string;
    description: string;
    width: number;
    length: number;
    id_counter: number;
    id_counter_nodes: number;
    icon : Icon;
    nodes: Nodes;
    group: Group;
}