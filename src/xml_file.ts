import { Microprocessor, Icon, Group, Components, ComponentsBridge,
    ComponentState, ComponentBridgeStates, ComponentsStates, NodeBinding,
    Nodes, Node, Position, Value, Input, Object, ObjectContainer } from './interfaces';

export class XMLFile {
    private microprocessor: Microprocessor | null = null;
    private parser: DOMParser = new DOMParser();

    constructor(xmlContent?: string) {
        if (xmlContent) {
            this.loadFromString(xmlContent);
        }
    }

    get Microprocessor(): Microprocessor | null {
        return this.microprocessor;
    }

    public loadFromString(xmlContent: string): void {
        this.microprocessor = this.load_Microprocessor(xmlContent);
    }

    private load_Microprocessor(data: string): Microprocessor {
        const xml_doc = this.parser.parseFromString(data, 'application/xml');
        
        // Check for parsing errors
        const parserError = xml_doc.querySelector('parsererror');
        if (parserError) {
            throw new Error('Erreur de parsing XML: ' + parserError.textContent);
        }

        // extract syms from microprocessor tag for the icon
        const syms: { [key: string]: number } = {};
        const microprocessorElem = xml_doc.getElementsByTagName('microprocessor')[0];
        if (!microprocessorElem) {
            throw new Error('Élément <microprocessor> non trouvé dans le XML');
        }

        for (let i = 0; i < 16; i++) {
            const symKey = `sym${i}`;
            const symValue = microprocessorElem.getAttribute(symKey);
            if (symValue) {
                syms[symKey] = parseInt(symValue, 10);
            }
        }

        // extract the child named "nodes" and pass to load_nodes
        const nodesData = xml_doc.getElementsByTagName('nodes')[0];
        
        // extract the child named "group" and pass to load_group
        const groupData = xml_doc.getElementsByTagName('group')[0];

        return {
            name: microprocessorElem.getAttribute('name') || '',
            description: microprocessorElem.getAttribute('description') || '',
            width: parseInt(microprocessorElem.getAttribute('width') || '0', 10),
            length: parseInt(microprocessorElem.getAttribute('length') || '0', 10),
            id_counter: parseInt(microprocessorElem.getAttribute('id_counter') || '0', 10),
            id_counter_nodes: parseInt(microprocessorElem.getAttribute('id_counter_node') || '0', 10),
            icon: new Icon(syms),
            nodes: this.load_nodes(nodesData),
            group: this.load_group(groupData)
        };
    }

    private load_nodes(xml_nodes: Element): Nodes {
        const nodes: Nodes = {};
        const nodelist = xml_nodes.getElementsByTagName('n');
        for (let i = 0; i < nodelist.length; i++) {
            const nodebindingElem = nodelist[i];
            const nodeBinding = this.load_nodebinding(nodebindingElem);
            nodes[nodeBinding.id] = nodeBinding;
        }
        return nodes;
    }

    private load_nodebinding(xml_nodebinding: Element): NodeBinding {
        const id = parseInt(xml_nodebinding.getAttribute('id') || '0', 10);
        const component_id = parseInt(xml_nodebinding.getAttribute('component_id') || '0', 10);
        const nodeElem = xml_nodebinding.getElementsByTagName('node')[0];
        const node = this.load_node(nodeElem);
        return {
            id,
            component_id,
            node
        };
    }

    private load_node(xml_node: Element): Node {
        const label = xml_node.getAttribute('label') || '';
        const description = xml_node.getAttribute('description') || '';
        const mode = parseInt(xml_node.getAttribute('mode') || '0', 10);
        const type = parseInt(xml_node.getAttribute('type') || '0', 10);
        const positionElem = xml_node.getElementsByTagName('position')[0];
        const position = this.load_position(positionElem);
        return {
            label,
            description,
            position,
            mode,
            type
        };
    }

    private load_input(xml_input: Element): Input {
        const idAttr = xml_input.tagName;
        const id = parseInt(idAttr.replace('in', ''), 10);
        const component_id = parseInt(xml_input.getAttribute('component_id') || '0', 10);
        const node_index_attr = xml_input.getAttribute('node_index');
        return {
            id,
            component_id,
            node_index: node_index_attr ? parseInt(node_index_attr, 10) : undefined
        };
    }

    private load_value(xml_value: Element): Value {
        const name = xml_value.tagName;
        const text = xml_value.getAttribute('text') || '';
        const value = xml_value.getAttribute('value') || '';
        return {
            name,
            text,
            value
        };
    }

    private load_position(xml_position: Element | undefined): Position {
        if (!xml_position) {
            return { x: 0, y: 0 , z: 0 };
        }
        const x = parseFloat(xml_position.getAttribute('x') || '0');
        const y = parseFloat(xml_position.getAttribute('y') || '0');
        const z = parseFloat(xml_position.getAttribute('z') || '0');
        return {
            x,
            y,
            z
        };
    }

    private load_group(xml_group: Element): Group {
        const componentsElem = xml_group.getElementsByTagName('components')[0];
        const components_bridgeElem = xml_group.getElementsByTagName('components_bridge')[0];
        const components_statesElem = xml_group.getElementsByTagName('component_states')[0];
        const component_bridge_statesElem = xml_group.getElementsByTagName('component_bridge_states')[0];

        return {
            components: this.load_components(componentsElem),
            components_bridge: this.load_components_bridge(components_bridgeElem),
            components_states: this.load_components_states(components_statesElem),
            components_bridge_states: this.load_component_bridge_states(component_bridge_statesElem)
        };
    }

    private load_object(xml_object: Element): Object {
        const id = parseInt(xml_object.getAttribute('id') || '0', 10);
        const positionElem = xml_object.getElementsByTagName('pos')[0];
        const position = this.load_position(positionElem);

        const inputs: Input[] = [];
        const values: Value[] = [];

        for (let i = 0; i < xml_object.children.length; i++) {
            const child = xml_object.children[i];
            if (child.tagName.startsWith('in') && child.tagName !== 'int') {
                inputs.push(this.load_input(child));
            } else if (child.tagName !== 'pos') {
                values.push(this.load_value(child));
            }
        }

        let properties: {[key: string]: string} = {};
        // store all attributes of xml_object except 'id' in properties
        for (let i = 0; i < xml_object.attributes.length; i++) {
            const attr = xml_object.attributes[i];
            if (attr.name !== 'id') {
                properties[attr.name] = attr.value;
            }
        }

        return {
            id,
            position,
            inputs,
            values,
            properties
        };
    }

    private load_object_container(xml_object_container: Element): ObjectContainer {
        const type = parseInt(xml_object_container.getAttribute('type') || '0', 10);
        const objectElem = xml_object_container.getElementsByTagName('object')[0];
        const object = this.load_object(objectElem);
        return {
            type,
            object
        };
    }

    private load_components(xml_components: Element): Components {
        const components: Components = {};
        const componentList = xml_components.getElementsByTagName('c');
        for (let i = 0; i < componentList.length; i++) {
            const objectContainerElem = componentList[i];
            const objectContainer = this.load_object_container(objectContainerElem);
            components[objectContainer.object.id] = objectContainer;
        }
        return components;
    }

    private load_components_bridge(xml_components_bridge: Element): ComponentsBridge {
        const components_bridge: ComponentsBridge = {};
        const componentList = xml_components_bridge.getElementsByTagName('c');
        for (let i = 0; i < componentList.length; i++) {
            const objectContainerElem = componentList[i];
            const typeAttr = objectContainerElem.getAttribute('type');
            const type = typeAttr ? parseInt(typeAttr, 10) : 0;
            const objectElem = objectContainerElem.getElementsByTagName('object')[0];
            const object = this.load_object(objectElem);
            components_bridge[object.id] = {
                type,
                object
            };
        }
        return components_bridge;
    }

    private load_component_state(xml_component_state: Element): ComponentState {
        const id = parseInt(xml_component_state.getAttribute('id') || '0', 10);
        const positionElem = xml_component_state.getElementsByTagName('pos')[0];
        const position = this.load_position(positionElem);

        const inputs: Input[] = [];
        const values: Value[] = [];
        const additionalProperties: { [key: string]: any } = {};

        // Store additional attributes
        for (let i = 0; i < xml_component_state.attributes.length; i++) {
            const attr = xml_component_state.attributes[i];
            if (attr.name !== 'id') {
                additionalProperties[attr.name] = attr.value;
            }
        }

        for (let i = 0; i < xml_component_state.children.length; i++) {
            const child = xml_component_state.children[i];
            if (child.tagName.startsWith('in') && child.tagName !== 'int') {
                inputs.push(this.load_input(child));
            } else if (child.tagName !== 'pos') {
                values.push(this.load_value(child));
            }
        }

        return {
            name: xml_component_state.tagName,
            id,
            position,
            inputs,
            values,
            additionalProperties
        };
    }

    private load_components_states(xml_components_states: Element): ComponentsStates {
        const components_states: ComponentsStates = {};
        const componentStateList = xml_components_states.children;
        for (let i = 0; i < componentStateList.length; i++) {
            const componentStateElem = componentStateList[i];
            const componentState = this.load_component_state(componentStateElem);
            components_states[componentState.id] = componentState;
        }
        return components_states;
    }

    private load_component_bridge_states(xml_component_bridge_states: Element): ComponentBridgeStates {
        const component_bridge_states: ComponentBridgeStates = {};
        const componentStateList = xml_component_bridge_states.children;
        for (let i = 0; i < componentStateList.length; i++) {
            const componentStateElem = componentStateList[i];
            const componentState = this.load_component_state(componentStateElem);
            component_bridge_states[componentState.id] = componentState;
        }
        return component_bridge_states;
    }

    private save_position(position: Position, full_name : boolean): string {
        const parts: string[] = [];
        if (position.x !== 0) parts.push(`x="${position.x}"`);
        if (position.y !== 0) parts.push(`y="${position.y}"`);
        if (position.z !== 0) parts.push(`z="${position.z}"`);

        let name = full_name ? 'position' : 'pos';

        return parts.length > 0 ? `<${name} ${parts.join(' ')}/>` : '';
    }

    private save_input(input: Input): string {
        let str = `<in${input.id} component_id="${input.component_id}"`;
        if (input.node_index !== undefined) {
            str += ` node_index="${input.node_index}"`;
        }
        str += '/>';
        return str;
    }

    private save_value(value: Value): string {
        let str = `<${value.name}`;
        if (value.text) str += ` text="${value.text}"`;
        if (value.value) str += ` value="${value.value}"`;
        str += '/>';
        return str;
    }

    private save_object(object: Object): string {
        let objStr = `<object id="${object.id}"`;
        // Add additional properties
        for (const key in object.properties) {
            objStr += ` ${key}="${object.properties[key]}"`;
        }
        objStr += '>';
        objStr += this.save_position(object.position, false);
        for (const input of object.inputs) {
            objStr += this.save_input(input);
        }
        for (const value of object.values) {
            objStr += this.save_value(value);
        }
        objStr += `</object>`;
        return objStr;
    }

    private save_object_container(objectContainer: ObjectContainer): string {
        let ocStr = objectContainer.type !== 0 ? `<c type="${objectContainer.type}">` : '<c>';
        ocStr += this.save_object(objectContainer.object);
        ocStr += `</c>`;
        return ocStr;
    }

    private save_components(components: Components): string {
        let compStr = `<components>`;
        for (const id in components) {
            const objectContainer = components[id];
            compStr += this.save_object_container(objectContainer);
        }
        compStr += `</components>`;
        return compStr;
    }

    private save_components_bridge(componentsBridge: ComponentsBridge): string {
        let compBrStr = `<components_bridge>`;
        for (const id in componentsBridge) {
            const objectContainer = componentsBridge[id];
            compBrStr += this.save_object_container(objectContainer);
        }
        compBrStr += `</components_bridge>`;
        return compBrStr;
    }

    private save_component_state(componentState: ComponentState, tagName: string): string {
        let csStr = `<${tagName} id="${componentState.id}"`;
        // Add additional properties
        for (const key in componentState.additionalProperties) {
            csStr += ` ${key}="${componentState.additionalProperties[key]}"`;
        }
        csStr += '>';
        csStr += this.save_position(componentState.position, false);
        for (const input of componentState.inputs) {
            csStr += this.save_input(input);
        }
        for (const value of componentState.values) {
            csStr += this.save_value(value);
        }
        csStr += `</${tagName}>`;
        return csStr;
    }

    private save_components_states(componentsStates: ComponentsStates): string {
        let compsStStr = `<component_states>`;
        let index = 0;
        for (const id in componentsStates) {
            const componentState = componentsStates[id];
            compsStStr += this.save_component_state(componentState, `c${index}`);
            index++;
        }
        compsStStr += `</component_states>`;
        return compsStStr;
    }

    private save_component_bridge_states(componentBridgeStates: ComponentBridgeStates): string {
        let compBrStStr = `<component_bridge_states>`;
        let index = 0;
        for (const id in componentBridgeStates) {
            const componentState = componentBridgeStates[id];
            compBrStStr += this.save_component_state(componentState, `c${index}`);
            index++;
        }
        compBrStStr += `</component_bridge_states>`;
        return compBrStStr;
    }

    private save_group(group: Group): string {
        let groupStr = `<group>`;
        groupStr += '<data type="740638250"><inputs/><outputs/></data>';
        groupStr += this.save_components(group.components);
        groupStr += this.save_components_bridge(group.components_bridge);
        groupStr += '<groups/>';
        groupStr += this.save_components_states(group.components_states);
        groupStr += this.save_component_bridge_states(group.components_bridge_states);
        groupStr += '<group_states/>';
        groupStr += `</group>`;
        return groupStr;
    }

    private save_node(node: Node): string {
        // let nodeStr = `<node label="${node.label}" mode="${node.mode}" type="${node.type}" description="${node.description}">`;
        let nodeStr = `<node label="${node.label}"`;
        if (node.mode !== 0) {
            nodeStr += ` mode="${node.mode}"`;
        }
        if (node.type !== 0) {
            nodeStr += ` type="${node.type}"`;
        }
        if (node.description) {
            nodeStr += ` description="${node.description}"`;
        }
        let pos_str = this.save_position(node.position, true);
        if (pos_str) {
            nodeStr += '>';
            nodeStr += pos_str;
            nodeStr += `</node>`;
        }
        else {
            nodeStr += '/>';
        }
        return nodeStr;
    }

    private save_nodes(nodes: Nodes): string {
        let nodesStr = `<nodes>`;
        for (const id in nodes) {
            const nodeBinding = nodes[id];
            nodesStr += `<n id="${nodeBinding.id}" component_id="${nodeBinding.component_id}">`;
            nodesStr += this.save_node(nodeBinding.node);
            nodesStr += `</n>`;
        }
        nodesStr += `</nodes>`;
        return nodesStr;
    }

    public save_XML(): string {
        if (!this.microprocessor) {
            throw new Error('Aucun microprocesseur chargé');
        }

        let xmlStr = `<?xml version="1.0" encoding="UTF-8"?>`;
        xmlStr += `<microprocessor name="${this.microprocessor.name}" description="${this.microprocessor.description}" width="${this.microprocessor.width}" length="${this.microprocessor.length}" id_counter="${this.microprocessor.id_counter}" id_counter_node="${this.microprocessor.id_counter_nodes}"`;
        
        // add syms
        const syms = (this.microprocessor.icon as Icon).toSyms();
        for (let i = 0; i < 16; i++) {
            const symKey = `sym${i}`;
            const symValue = syms[symKey];
            if (symValue !== undefined) {
                xmlStr += ` ${symKey}="${symValue}"`;
            }
        }
        xmlStr += `>`;
        
        // add nodes
        xmlStr += this.save_nodes(this.microprocessor.nodes);
        
        // add group
        xmlStr += this.save_group(this.microprocessor.group);
        xmlStr += `</microprocessor>`;
        xmlStr += '\n'; // add final newline
        return xmlStr;
    }
}
