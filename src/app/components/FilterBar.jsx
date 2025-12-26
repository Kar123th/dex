"use client";

import { useState, useEffect } from 'react'
import {
  Box,
  HStack,
  Text,
  Button,
  Input,
} from '@chakra-ui/react'
import { Search, TrendingUp, Star, ArrowUpRight, ArrowDownRight, TreePalm, User, Zap, Megaphone } from 'lucide-react'
import { useSidebar } from '@/contexts/SidebarContext'

export default function FilterBar({ onFiltersChange }) {
  const { selectedMenuItem } = useSidebar()
  const [timeFilter, setTimeFilter] = useState('24h')
  const [categoryFilter, setCategoryFilter] = useState('trending')
  const [rankBy, setRankBy] = useState('trending_1h')
  const [sortOrder, setSortOrder] = useState('desc')
  const [searchQuery, setSearchQuery] = useState('')

  // Auto-set filters based on sidebar selection
  useEffect(() => {
    let newFilters = {}

    switch (selectedMenuItem) {
      case 'new-pairs':
        newFilters = {
          categoryFilter: 'new_pairs',
          rankBy: 'trending_1h',
          sortOrder: 'desc'
        }
        break
      case 'gainers-losers':
        newFilters = {
          categoryFilter: 'gainers',
          rankBy: 'price_change',
          sortOrder: 'desc'
        }
        break
      default:
        // For other menu items, keep current filters
        return
    }

    // Update state
    setCategoryFilter(newFilters.categoryFilter)
    setRankBy(newFilters.rankBy)
    setSortOrder(newFilters.sortOrder)

    // Notify parent component
    onFiltersChange?.({
      timeFilter,
      categoryFilter: newFilters.categoryFilter,
      rankBy: newFilters.rankBy,
      sortOrder: newFilters.sortOrder,
      searchQuery
    })
  }, [selectedMenuItem]) // Remove onFiltersChange from dependencies to prevent infinite loop

  const timeOptions = [
    { value: '5m', label: '5 minutes' },
    { value: '1h', label: '1 hour' },
    { value: '6h', label: '6 hours' },
    { value: '24h', label: '24 hours' },
  ]

  // Reorganized category options - trending grouped together
  const categoryOptions = [
    { value: 'trending', label: 'Trending', color: 'purple', icon: TrendingUp },
    { value: 'trending_5m', label: '5m', color: 'purple', icon: TrendingUp },
    { value: 'trending_1h', label: '1h', color: 'purple', icon: TrendingUp },
    { value: 'trending_6h', label: '6h', color: 'purple', icon: TrendingUp },
    { value: 'trending_24h', label: '24h', color: 'purple', icon: TrendingUp },
    { value: 'top', label: 'Top', color: 'purple', icon: Star },
    { value: 'gainers', label: 'Gainers', color: 'purple', icon: ArrowUpRight },
    { value: 'losers', label: 'Losers', color: 'purple', icon: ArrowDownRight },
    { value: 'new_pairs', label: 'New Pairs', color: 'purple', icon: TreePalm },
    { value: 'profile', label: 'Profile', color: 'purple', icon: User },
    { value: 'boosted', label: 'Boosted', color: 'purple', icon: Zap },
    { value: 'ads', label: 'Ads', color: 'purple', icon: Megaphone },
  ]

  const rankByOptions = [
    { value: 'trending_1h', label: 'Trending 1h' },
    { value: 'trending_5m', label: 'Trending 5m' },
    { value: 'trending_6h', label: 'Trending 6h' },
    { value: 'trending_24h', label: 'Trending 24h' },
    { value: 'volume', label: 'Volume' },
    { value: 'liquidity', label: 'Liquidity' },
    { value: 'market_cap', label: 'Market Cap' },
    { value: 'price_change', label: 'Price Change' },
  ]

  const handleTimeChange = (value) => {
    setTimeFilter(value)
    onFiltersChange?.({
      timeFilter: value,
      categoryFilter,
      rankBy,
      sortOrder,
      searchQuery
    })
  }

  const handleCategoryChange = (value) => {
    setCategoryFilter(value)
    onFiltersChange?.({
      timeFilter,
      categoryFilter: value,
      rankBy,
      sortOrder,
      searchQuery
    })
  }

  const handleRankByChange = (value) => {
    setRankBy(value)
    onFiltersChange?.({
      timeFilter,
      categoryFilter,
      rankBy: value,
      sortOrder,
      searchQuery
    })
  }

  const handleSortOrderToggle = () => {
    const newOrder = sortOrder === 'desc' ? 'asc' : 'desc'
    setSortOrder(newOrder)
    onFiltersChange?.({
      timeFilter,
      categoryFilter,
      rankBy,
      sortOrder: newOrder,
      searchQuery
    })
  }

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    onFiltersChange?.({
      timeFilter,
      categoryFilter,
      rankBy,
      sortOrder,
      searchQuery: value
    })
  }

  return (
    <Box
      bg="blue.975"
      borderRadius="0"
      borderY="1px solid"
      borderColor="whiteAlpha.200"
      px={{ base: 2, md: 6 }}
      py={{ base: 2, md: 2 }}
      mb={0}
      mt={{ base: 0, md: 2 }}
      backdropFilter="blur(20px)"
      w="full"
      overflowX="auto"
      position="sticky"
      top={{ base: '0', md: '0' }}
      zIndex={10}
      transition="all 0.3s ease"
      sx={{
        '::-webkit-scrollbar': { height: '6px', background: 'transparent' },
        '::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.08)', borderRadius: '8px' },
      }}
    >
      {/* Single Row - All Filters */}
      <HStack
        spacing={{ base: 2, md: 4 }}
        wrap="nowrap"
        align="center"
        justify="space-between"
        minH={{ base: '44px', md: '48px' }}
        w="full"
        flexWrap="nowrap"
        overflowX="auto"
        px={{ base: 2, md: 0 }}
        css={{
          '&::-webkit-scrollbar': {
            height: '4px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '4px',
          },
        }}
      >
        {/* Left Side - Time Filter and Category Filters */}
        <HStack
          spacing={{ base: 2, md: 3 }}
          wrap="nowrap"
          align="center"
          flex="1"
          justify="flex-start"
          minW={{ base: 'auto', md: 'auto' }}
        >
          {/* Time Filter Dropdown */}
          <Box position="relative" flexShrink={0}>
            <select
              value={timeFilter}
              onChange={(e) => handleTimeChange(e.target.value)}
              style={{
                padding: '8px 36px 8px 14px',
                fontSize: '13px',
                fontWeight: '500',
                border: '1px solid rgba(194, 242, 255, 0.12)',
                borderRadius: '8px',
                background: 'linear-gradient(0deg, rgba(4, 7, 20, 0.12), rgba(4, 7, 20, 0.12))',
                backdropFilter: 'blur(20px)',
                boxShadow: '0px 2px 2px rgba(0, 0, 0, 0.15), 0px 4px 12px -4px rgba(24, 39, 75, 0.08)',
                color: 'white',
                cursor: 'pointer',
                appearance: 'none',
                minWidth: '145px',
                width: 'auto',
                transition: 'all 0.2s ease',
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 12px center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '16px',
                overflow: 'visible',
                textOverflow: 'clip',
              }}
            >
              {timeOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  style={{
                    background: '#0a0a0a',
                    color: 'white',
                    padding: '8px 12px'
                  }}
                >
                  Last {option.label}
                </option>
              ))}
            </select>
          </Box>

          {/* Category Filter Buttons - All in one line */}
          <HStack spacing={2} wrap="nowrap" align="center" flexShrink={0} overflowX="auto">
            {/* Trending group with separator */}
            <HStack spacing={0} align="center" bg="whiteAlpha.100" borderRadius="md" p={1} flexShrink={0}>
              <HStack spacing={1}>
                {categoryOptions.filter(opt => opt.value === 'trending' || opt.value.startsWith('trending_')).map((option, index, arr) => {
                  const Icon = option.icon;
                  const showIcon = option.value === 'trending'; // Only show icon for main "Trending" button
                  return (
                    <HStack key={option.value} spacing={1} align="center">
                      <Button
                        size="sm"
                        variant={categoryFilter === option.value ? "solid" : "ghost"}
                        bg={categoryFilter === option.value ? `${option.color}.500` : "transparent"}
                        color={categoryFilter === option.value ? "white" : "whiteAlpha.700"}
                        _hover={{ bg: categoryFilter === option.value ? `${option.color}.600` : "whiteAlpha.200" }}
                        _active={{ bg: categoryFilter === option.value ? `${option.color}.700` : "whiteAlpha.300" }}
                        fontWeight="medium"
                        fontSize="xs"
                        px={2}
                        py={1}
                        h="auto"
                        minW="auto"
                        onClick={() => handleCategoryChange(option.value)}
                      >
                        <HStack spacing={1} align="center">
                          {showIcon && <Icon size={11} />}
                          <Text fontSize="xs">{option.label}</Text>
                        </HStack>
                      </Button>
                      {index < arr.length - 1 && (
                        <Box w="1px" h="12px" bg="whiteAlpha.300" />
                      )}
                    </HStack>
                  );
                })}
              </HStack>
            </HStack>

            {/* Gainers/Losers group with separator */}
            <HStack spacing={0} align="center" bg="whiteAlpha.100" borderRadius="md" p={1}>
              <HStack spacing={1}>
                {categoryOptions.filter(opt => ['gainers', 'losers'].includes(opt.value)).map((option, index, arr) => {
                  const Icon = option.icon;
                  return (
                    <HStack key={option.value} spacing={1} align="center">
                      <Button
                        size="sm"
                        variant={categoryFilter === option.value ? "solid" : "ghost"}
                        bg={categoryFilter === option.value ? `${option.color}.500` : "transparent"}
                        color={categoryFilter === option.value ? "white" : "whiteAlpha.700"}
                        _hover={{ bg: categoryFilter === option.value ? `${option.color}.600` : "whiteAlpha.200" }}
                        _active={{ bg: categoryFilter === option.value ? `${option.color}.700` : "whiteAlpha.300" }}
                        fontWeight="medium"
                        fontSize="xs"
                        px={2}
                        py={1}
                        h="auto"
                        minW="auto"
                        onClick={() => handleCategoryChange(option.value)}
                      >
                        <HStack spacing={1} align="center">
                          <Icon size={11} />
                          <Text fontSize="xs">{option.label}</Text>
                        </HStack>
                      </Button>
                      {index < arr.length - 1 && (
                        <Box w="1px" h="12px" bg="whiteAlpha.300" />
                      )}
                    </HStack>
                  );
                })}
              </HStack>
            </HStack>

            {/* Top group */}
            <HStack spacing={0} align="center" bg="whiteAlpha.100" borderRadius="md" p={1}>
              <HStack spacing={1}>
                {categoryOptions.filter(opt => ['top'].includes(opt.value)).map(option => {
                  const Icon = option.icon;
                  return (
                    <Button
                      key={option.value}
                      size="sm"
                      variant={categoryFilter === option.value ? "solid" : "ghost"}
                      bg={categoryFilter === option.value ? `${option.color}.500` : "transparent"}
                      color={categoryFilter === option.value ? "white" : "whiteAlpha.700"}
                      _hover={{ bg: categoryFilter === option.value ? `${option.color}.600` : "whiteAlpha.200" }}
                      _active={{ bg: categoryFilter === option.value ? `${option.color}.700` : "whiteAlpha.300" }}
                      fontWeight="medium"
                      fontSize="xs"
                      px={2}
                      py={1}
                      h="auto"
                      minW="auto"
                      onClick={() => handleCategoryChange(option.value)}
                    >
                      <HStack spacing={1} align="center">
                        <Icon size={11} />
                        <Text fontSize="xs">{option.label}</Text>
                      </HStack>
                    </Button>
                  );
                })}
              </HStack>
            </HStack>

            {/* New Pairs group */}
            <HStack spacing={0} align="center" bg="whiteAlpha.100" borderRadius="md" p={1}>
              <HStack spacing={1}>
                {categoryOptions.filter(opt => ['new_pairs'].includes(opt.value)).map(option => {
                  const Icon = option.icon;
                  return (
                    <Button
                      key={option.value}
                      size="sm"
                      variant={categoryFilter === option.value ? "solid" : "ghost"}
                      bg={categoryFilter === option.value ? `${option.color}.500` : "transparent"}
                      color={categoryFilter === option.value ? "white" : "whiteAlpha.700"}
                      _hover={{ bg: categoryFilter === option.value ? `${option.color}.600` : "whiteAlpha.200" }}
                      _active={{ bg: categoryFilter === option.value ? `${option.color}.700` : "whiteAlpha.300" }}
                      fontWeight="medium"
                      fontSize="xs"
                      px={2}
                      py={1}
                      h="auto"
                      minW="auto"
                      onClick={() => handleCategoryChange(option.value)}
                    >
                      <HStack spacing={1} align="center">
                        <Icon size={11} />
                        <Text fontSize="xs">{option.label}</Text>
                      </HStack>
                    </Button>
                  );
                })}
              </HStack>
            </HStack>

            {/* Profile/Boosted/Ads group with separator */}
            <HStack spacing={0} align="center" bg="whiteAlpha.100" borderRadius="md" p={1}>
              <HStack spacing={1}>
                {categoryOptions.filter(opt => ['profile', 'boosted', 'ads'].includes(opt.value)).map((option, index, arr) => {
                  const Icon = option.icon;
                  return (
                    <HStack key={option.value} spacing={1} align="center">
                      <Button
                        size="sm"
                        variant={categoryFilter === option.value ? "solid" : "ghost"}
                        bg={categoryFilter === option.value ? `${option.color}.500` : "transparent"}
                        color={categoryFilter === option.value ? "white" : "whiteAlpha.700"}
                        _hover={{ bg: categoryFilter === option.value ? `${option.color}.600` : "whiteAlpha.200" }}
                        _active={{ bg: categoryFilter === option.value ? `${option.color}.700` : "whiteAlpha.300" }}
                        fontWeight="medium"
                        fontSize="xs"
                        px={2}
                        py={1}
                        h="auto"
                        minW="auto"
                        onClick={() => handleCategoryChange(option.value)}
                      >
                        <HStack spacing={1} align="center">
                          <Icon size={11} />
                          <Text fontSize="xs">{option.label}</Text>
                        </HStack>
                      </Button>
                      {index < arr.length - 1 && (
                        <Box w="1px" h="12px" bg="whiteAlpha.300" />
                      )}
                    </HStack>
                  );
                })}
              </HStack>
            </HStack>
          </HStack>
        </HStack>

        {/* Right Side - Rank By and Sort Order */}
        <HStack
          spacing={{ base: 2, md: 3 }}
          align="center"
          justify="flex-end"
          minW={{ base: 'auto', md: 'auto' }}
          flexShrink={0}
        >
          <Text
            color="whiteAlpha.600"
            fontSize={{ base: 'xs', md: 'sm' }}
            fontWeight="medium"
            display={{ base: 'none', md: 'block' }}
          >
            Rank by:
          </Text>
          <Box position="relative" flexShrink={0}>
            <select
              value={rankBy}
              onChange={(e) => handleRankByChange(e.target.value)}
              style={{
                padding: '8px 32px 8px 12px',
                fontSize: '13px',
                fontWeight: '500',
                border: '1px solid rgba(194, 242, 255, 0.12)',
                borderRadius: '8px',
                background: 'linear-gradient(0deg, rgba(4, 7, 20, 0.12), rgba(4, 7, 20, 0.12))',
                backdropFilter: 'blur(20px)',
                boxShadow: '0px 2px 2px rgba(0, 0, 0, 0.15), 0px 4px 12px -4px rgba(24, 39, 75, 0.08)',
                color: 'white',
                cursor: 'pointer',
                appearance: 'none',
                minWidth: '110px',
                transition: 'all 0.2s ease',
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 10px center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '16px',
                zIndex: 9999,
                position: 'relative',
              }}
            >
              {rankByOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  style={{
                    background: '#0a0a0a',
                    color: 'white',
                    padding: '8px 12px'
                  }}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </Box>
          <Button
            size="sm"
            variant="ghost"
            color="whiteAlpha.700"
            _hover={{ bg: "whiteAlpha.100", color: "white" }}
            rightIcon={<span style={{ fontSize: '12px' }}>{sortOrder === 'desc' ? '▼' : '▲'}</span>}
            fontWeight="medium"
            fontSize={{ base: 'xs', md: 'sm' }}
            onClick={handleSortOrderToggle}
            px={{ base: 2, md: 2 }}
            py={1}
            flexShrink={0}
          >
            {sortOrder === 'desc' ? 'Desc' : 'Asc'}
          </Button>
        </HStack>
      </HStack>
    </Box>
  )
}
