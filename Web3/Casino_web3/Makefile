-include .env

.PHONY: deploy_bnb_testnet
deploy_bnb_testnet:
	@echo "Deploying contracts..."
	forge script script/Counter.s.sol \
		--force \
		--broadcast \
		--rpc-url $(BSC_TESTNET_RPC_URL) \
		--private-key $(PRIVATE_KEY) \
		--verify \
		--etherscan-api-key $(ETHERSCAN_API_KEY) \
		-vvvv
