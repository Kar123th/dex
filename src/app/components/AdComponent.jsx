"use client";

import {
  Box,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import Image from "next/image";

export default function AdComponent({ adData }) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <Box
      position="relative"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      mb={4}
      width={{ base: '100%', sm: 'full' }}
      height={{ base: 'auto', sm: '80px' }}
      overflow="hidden"
      cursor="pointer"
      _hover={{
        borderColor: "whiteAlpha.400",
        transform: "translateY(-1px)",
        transition: "all 0.2s",
      }}
      onClick={() => {
        window.open("https://summon.fun/", "_blank");
      }}
    >
      {/* Banner Image */}
      <Image
        src="/Banner_.svg"
        alt="Advertisement Banner"
        fill
        style={{
          objectFit: 'cover',
          objectPosition: 'center',
        }}
        priority
      />

      {/* Close Button */}
      <Box
        position="absolute"
        top="2"
        right="2"
        zIndex="2"
        width="24px"
        height="24px"
        borderRadius="full"
        bg="whiteAlpha.200"
        border="1px solid"
        borderColor="whiteAlpha.400"
        display="flex"
        alignItems="center"
        justifyContent="center"
        cursor="pointer"
        _hover={{
          bg: "whiteAlpha.300",
          borderColor: "whiteAlpha.600",
        }}
        onClick={(e) => {
          e.stopPropagation();
          setIsVisible(false);
        }}
      >
        <Text
          color="white"
          fontSize="16px"
          fontWeight="bold"
        >
          ×
        </Text>
      </Box>

      {/* Ad Badge */}
      <a
        href="https://summon.fun/"
        target="_blank"
        rel="noopener noreferrer"
        style={{ textDecoration: 'none', position: 'absolute', bottom: 8, right: 8, zIndex: 2 }}
        onClick={e => e.stopPropagation()}
      >
        <Box
          px={1.5}
          py={0.5}
          borderRadius="md"
          bg="whiteAlpha.200"
          border="1px solid"
          borderColor="whiteAlpha.400"
          backdropFilter="blur(4px)"
          minW="32px"
          minH="18px"
          display="flex"
          alignItems="center"
          justifyContent="center"
          _hover={{ bg: 'whiteAlpha.300', borderColor: 'whiteAlpha.600' }}
        >
          <Text
            color="white"
            fontSize="10px"
            fontWeight="bold"
            textTransform="uppercase"
            letterSpacing="0.5px"
          >
            Ad
          </Text>
        </Box>
      </a>
    </Box>
  );
}
