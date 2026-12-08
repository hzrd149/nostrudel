import {
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  ModalProps,
  Select,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { WalletConnect } from "applesauce-wallet-connect";
import { generateSecretKey } from "nostr-tools";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ChevronDownIcon, ChevronUpIcon } from "../../../components/icons";
import QrCodeSvg from "../../../components/qr-code/qr-code-svg";
import { RelayUrlInput } from "../../../components/relay-url-input";
import { logger } from "../../../helpers/debug";
import useAsyncAction from "../../../hooks/use-async-action";
import pool from "../../../services/pool";
import { addNwcWallet, WALLET_TYPE_LABELS } from "../../../services/wallets";

const log = logger.extend("AddWallet");
const DAY = 24 * 60 * 60;

/** Connection lifetimes offered for the wallet auth request, in seconds (0 means it never expires) */
const EXPIRATION_OPTIONS = [
  { label: "Never", value: 0 },
  { label: "1 day", value: DAY },
  { label: "1 week", value: 7 * DAY },
  { label: "1 month", value: 30 * DAY },
  { label: "1 year", value: 365 * DAY },
];

/**
 * NWC "wallet auth" connect flow (NIP-47): show a QR the user scans with their wallet. When the wallet
 * connects back over nostr, we hand the parent a full nostr+walletconnect:// string to persist.
 */
function NwcQrConnect({ onConnect }: { onConnect: (uri: string) => void }) {
  const [relay, setRelay] = useState("wss://relay.getalby.com/v1");
  const [expiration, setExpiration] = useState(0);
  const advanced = useDisclosure();
  const client = useMemo(() => new WalletConnect({ pool, relays: [relay], secret: generateSecretKey() }), [relay]);

  useEffect(() => {
    const controller = new AbortController();
    client
      .waitForService(controller.signal)
      .then(() => {
        if (!controller.signal.aborted && client.connectURI) onConnect(client.connectURI);
      })
      .catch((error) => {
        if (!controller.signal.aborted) log("NWC authorization failed:", error);
      });
    return () => controller.abort();
  }, [client, onConnect]);

  const uri = useMemo(
    () =>
      client.getAuthURI({
        methods: ["get_balance", "get_info", "list_transactions", "make_invoice", "pay_invoice"],
        notifications: ["payment_received"],
        name: "noStrudel",
        expiresAt: expiration ? Math.floor(Date.now() / 1000) + expiration : undefined,
      }),
    [client, expiration],
  );

  return (
    <Flex direction="column" gap="2" alignItems="center">
      <Link href={uri} bg="white" p="4" borderRadius="md">
        <QrCodeSvg content={uri} w="48" h="48" aria-label="Wallet auth QR code" />
      </Link>
      <RelayUrlInput value={relay} onChange={(e) => setRelay(e.target.value)} w="full" />
      <Button as={Link} href={uri} colorScheme="primary" w="full">
        Open in wallet
      </Button>
      <Button w="full" variant="link" p="2" onClick={advanced.onToggle}>
        <Divider />
        <Box as="span" ml="4" mr="2">
          Advanced
        </Box>
        {advanced.isOpen ? <ChevronUpIcon boxSize={5} mr="2" /> : <ChevronDownIcon boxSize={5} mr="2" />}
        <Divider />
      </Button>
      {advanced.isOpen && (
        <FormControl>
          <FormLabel>Expiration</FormLabel>
          <Select value={expiration} onChange={(e) => setExpiration(parseInt(e.target.value))}>
            {EXPIRATION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormControl>
      )}
    </Flex>
  );
}

export default function AddWalletModal({ onClose, ...props }: Omit<ModalProps, "children">) {
  const toast = useToast();
  const [mode, setMode] = useState<"qr" | "paste">("qr");
  const [name, setName] = useState("");
  const [uri, setUri] = useState("");

  // Persist a connection string and close on success
  const { loading, run: connect } = useAsyncAction(async (connectUri: string) => {
    await addNwcWallet({ name: name.trim() || WALLET_TYPE_LABELS.nwc, uri: connectUri });
    onClose();
  });

  const handleAdd = useCallback(() => {
    if (!uri.trim()) return toast({ description: "Paste a NWC connection string", status: "error" });
    connect(uri.trim());
  }, [uri, connect, toast]);

  return (
    <Modal onClose={onClose} size="lg" {...props}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Connect a wallet</ModalHeader>
        <ModalCloseButton />
        <ModalBody display="flex" flexDirection="column" gap="4">
          <FormControl>
            <FormLabel>Name</FormLabel>
            <Input
              placeholder={`Default: ${WALLET_TYPE_LABELS.nwc}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </FormControl>

          <Tabs
            colorScheme="primary"
            isFitted
            index={mode === "qr" ? 0 : 1}
            onChange={(index) => setMode(index === 0 ? "qr" : "paste")}
          >
            <TabList>
              <Tab>Scan QR</Tab>
              <Tab>Paste string</Tab>
            </TabList>
            <TabPanels>
              <TabPanel px="0" pt="4">
                <NwcQrConnect onConnect={connect} />
              </TabPanel>
              <TabPanel px="0" pt="4">
                <Flex direction="column" gap="2">
                  <Text id="nwc-paste-permissions">
                    When creating the connection in your wallet, allow wallet info, balance, transaction history,
                    creating and paying invoices, and payment received notifications.
                  </Text>
                  <Textarea
                    aria-label="Nostr Wallet Connect connection string"
                    aria-describedby="nwc-paste-permissions"
                    placeholder="nostr+walletconnect://..."
                    value={uri}
                    onChange={(e) => setUri(e.target.value)}
                    rows={3}
                    fontFamily="mono"
                  />
                </Flex>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
        <ModalFooter gap="2">
          <Button onClick={onClose} variant="ghost" isDisabled={loading}>
            Cancel
          </Button>
          {/* The QR flow connects on its own, so the Add button is only for the paste flow */}
          {mode === "paste" && (
            <Button colorScheme="primary" onClick={handleAdd} isLoading={loading}>
              Add
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
