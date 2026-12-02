import { Flex, Spin } from "antd";
import './Spinner.css'

export default function Spinner() {
	return (
		<Flex align="center" gap="medium">
			<Spin size="large" className="coloSpinner" />
		</Flex>
	);
}
