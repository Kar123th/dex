"use client";

import { Box, HStack, Button, Text } from '@chakra-ui/react';
import { Settings } from 'lucide-react';
import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import ManageListsModal from './ManageListsModal';

export default function WatchlistFilter({ selectedList, onListChange }) {
  const { watchlistLists = [] } = useUser();
  const [showManageLists, setShowManageLists] = useState(false);

  const allLists = [
    { id: 'main', name: 'Main Watchlist' },
    ...watchlistLists.map(list => ({
      id: list.id,
      name: list.name
    }))
  ];

  return (
    <>
      <Box
        bg="blue.975"
        borderRadius="xl"
        border="1px solid"
        borderColor="whiteAlpha.200"
        p={2}
        mb={4}
        backdropFilter="blur(20px)"
        overflowX={{ base: 'auto', md: 'visible' }}
        width="100%"
      >
        <HStack
          spacing={{ base: 2, sm: 3, md: 4 }}
          align="center"
          justify="space-between"
          w="full"
          minWidth={0}
        >
          <HStack spacing={{ base: 2, sm: 3, md: 4 }} overflowX="auto" flex={1}>
            {allLists.map((list) => (
              <Button
                key={list.id}
                size="sm"
                variant="ghost"
                bg="transparent"
                color={selectedList === list.id ? "gray.300" : "whiteAlpha.700"}
                _hover={{ bg: "whiteAlpha.200", color: "white" }}
                _active={{ bg: "whiteAlpha.300" }}
                fontWeight="medium"
                fontSize={{ base: 'xs', sm: 'sm' }}
                px={{ base: 2, sm: 3 }}
                py={1}
                h="auto"
                minW={0}
                borderRadius="lg"
                borderBottom={selectedList === list.id ? "2px solid" : "2px solid transparent"}
                borderBottomColor={selectedList === list.id ? "gray.300" : "transparent"}
                onClick={() => onListChange(list.id)}
                mb={2}
                flexShrink={0}
              >
                <Text fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="medium" whiteSpace="nowrap">
                  {list.name}
                </Text>
              </Button>
            ))}
          </HStack>

          {/* Manage button */}
          <Button
            size="sm"
            variant="ghost"
            bg="transparent"
            color="whiteAlpha.700"
            _hover={{ bg: "whiteAlpha.200", color: "white" }}
            _active={{ bg: "whiteAlpha.300" }}
            fontWeight="medium"
            fontSize={{ base: 'xs', sm: 'sm' }}
            px={{ base: 2, sm: 3 }}
            py={1}
            h="auto"
            borderRadius="lg"
            onClick={() => setShowManageLists(true)}
            leftIcon={<Settings size={16} />}
            flexShrink={0}
          >
            <Text fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="medium" whiteSpace="nowrap">
              Manage
            </Text>
          </Button>
        </HStack>
      </Box>

      <ManageListsModal
        isOpen={showManageLists}
        onClose={() => setShowManageLists(false)}
      />
    </>
  );
}
