<template>
  <div class="content">
    <div class="instructions">
      <h2>{{ t("message.subtitle") }}</h2>
      <div class="legend-wrapper">
        <div class="legend">
          <button
            type="button"
            class="legend-item search-hint"
            @click="$emit('open-search')"
          >
            <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.75" />
              <path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
            </svg>
            <span class="search-label">{{ $i18n.locale === 'fr' ? 'Rechercher' : 'Search' }}</span>
            <span class="search-shortcut">
              <span>{{ $i18n.locale === 'fr' ? 'avec' : 'with' }}</span>
              <kbd>⌘</kbd> + <kbd>K</kbd>
            </span>
          </button>
         </div>
         <div class="legend">
          <div class="legend-item">
            <img src="../assets/icons/star.svg" alt="star" :height="16" />
            <span>{{ t("message.legend.star") }}</span>
          </div>
          <div class="legend-item">
            <img src="../assets/icons/new.svg" alt="new" :height="16" />
            <span>{{ t("message.legend.new") }}</span>
          </div>
          <div class="legend-item">
            <img src="../assets/icons/heart.svg" alt="heart" :height="16" />
            <span>{{ t("message.legend.heart") }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-if="loading" class="loading-state">
      <p>{{ t("message.loading") || "Loading..." }}</p>
    </div>
    <div v-else-if="fetchError" class="error-state">
      <p>{{ t("message.error") || "Error loading data" }}: {{ fetchError }}</p>
    </div>
    <div v-else v-for="category in orderedCategories" :key="category" class="category">
      <h3>{{ $t(`message.categories.${category}`).toLowerCase() }}</h3>
      <div class="cards">
        <label
          v-for="(item, index) in groupedItems[category]"
          :key="index"
          class="btn"
          :class="[
            'btn',
            $i18n.locale === 'fr' ? 'btn-gold' : 'btn-green',
            { checked: isItemChecked(item) },
          ]"
          tabindex="0"
          @keydown.space.prevent="toggleItem(item)"
          @keydown.enter.prevent="toggleItem(item)"
          role="checkbox"
          :aria-checked="isItemChecked(item)"
        >
          <input 
            type="checkbox" 
            :checked="isItemChecked(item)" 
            @change="toggleItem(item)"
            :aria-label="`Select ${item.name} for installation`"
          />
          <Bubble
            :description="getLocalizedDescription(item)"
            v-if="hoveredItem === item.code"
          />
          <img
            :src="item.logo"
            :alt="item.name + ' logo'"
            :height="48"
            :ratio="1 / 1"
            loading="lazy"
            decoding="async"
          />
          <span
            class="name"
            @mouseover="showBubble(item.code)"
            @mouseleave="hideBubble"
            >{{ item.name }}</span
          >
          <img
            v-if="item.special !== 'none'"
            :src="getIconUrl(item.special)"
            :alt="item.special"
            :class="item.special"
            :height="16"
          />
        </label>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from "vue";
import { store } from "../store";
import Bubble from "./Bubble.vue";
import { useI18n } from "vue-i18n";
import { Item } from "../services/dataService";

const orderedCategories = [
  "internet",
  "messaging",
  "productivity",
  "tools",
  "multimedia",
  "developer",
  "security",
];

export default defineComponent({
  name: "CheckList",
  emits: ["open-search"],
  components: {
    Bubble,
    useI18n,
  },
  props: {
    items: {
      type: Array as () => Item[],
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    fetchError: {
      type: String,
      default: null
    }
  },

  setup(props) {
    const hoveredItem = ref<string | null>(null);

    const showBubble = (itemCode: string) => {
      hoveredItem.value = itemCode;
    };

    const hideBubble = () => {
      hoveredItem.value = null;
    };

    const isItemChecked = (item: Item): boolean => {
      return store.isItemChecked(item.brew);
    };

    const toggleItem = (item: Item): void => {
      store.toggleItem(item.brew, item.tap);
    };

    const groupedItems = computed(() => {
      return props.items.reduce((acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      }, {} as Record<string, Item[]>);
    });

    const { t } = useI18n();

    const getIconUrl = (name: string): string => {
      return new URL(`../assets/icons/${name}.svg`, import.meta.url).href;
    };

    const hasTranslation = (code: string): boolean => {
      const key = `message.descriptions.${code}`;
      return t(key) !== key;
    };

    const getLocalizedDescription = (item: Item): string => {
      const locale = useI18n().locale.value;
      if (locale === 'fr' && item.descriptionFR) {
        return item.descriptionFR;
      }
      return item.descriptionEN || '';
    };

    return {
      orderedCategories,
      toggleItem,
      isItemChecked,
      showBubble,
      hideBubble,
      hoveredItem,
      t,
      groupedItems,
      getIconUrl,
      loading: computed(() => props.loading),
      fetchError: computed(() => props.fetchError),
      hasTranslation,
      getLocalizedDescription,
    };
  },
});
</script>

<style scoped>
.content {
  width: 90%;
  margin: 0 auto;
}

.loading-state,
.error-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2em;
  margin: 1em 0;
  border: 1px solid rgb(200, 200, 200);
  border-radius: 15px;
}

.error-state {
  color: #d83b01;
  background-color: rgba(216, 59, 1, 0.05);
}

.category {
  border: 1px solid rgb(200, 200, 200);
  border-radius: 15px;
  position: relative;
  padding: 14px;
  margin-bottom: 3em;
  & h3 {
    position: absolute;
    top: -40px;
    background-color: var(--background-color);
    left: 30px;
    padding: 5px;
    color: rgb(112, 112, 112);
  }
}

.cards {
  display: flex;
  box-sizing: border-box;
  flex-flow: row wrap;
  gap: 1.04521rem;
  width: 100%;
  margin-top: 6px;
  .card {
    display: flex;
    border: grey solid 1px;
    border-radius: 1rem;
    padding: 0.5rem;
  }
  .card:hover {
    background-color: rgba(240, 240, 240, 0.5);
  }
  label {
    display: grid;
    align-items: center;
    gap: 0.5rem;
    width: 170px;
    padding: 1em;
    user-select: none;
    & img {
      justify-self: center;
      max-height: inherit;
      -webkit-user-drag: none;
      user-select: none;
      -moz-user-select: none;
      -webkit-user-select: none;
      -ms-user-select: none;
    }
    & span {
      justify-self: center;
    }
    &:hover .bubble {
      display: block;
    }
    &:hover .name:after {
      opacity: 1;
    }
    &.btn-green.checked {
      background-color: rgba(161, 229, 161, 0.5);
      top: 2px;
      box-shadow: 0 0 0 1px #50b280 inset,
        0 0 0 2px rgba(200, 255, 204, 0.1) inset, 0 1px 0 0 #50b280,
        0 1px 1px 1px rgba(0, 0, 0, 0.2);
    }
    &.btn-green.checked:hover {
      background-color: rgba(161, 229, 161, 0.8);
    }
    &.btn-green.checked:active {
      background-color: rgba(161, 229, 161, 1);
      box-shadow: 0 0 0 1px #50b280 inset,
        0 0 0 1px rgb(80, 178, 128, 0.15) inset,
        0 1px 3px 1px rgb(80, 178, 128, 0.1);
    }
    &.btn-gold.checked {
      top: 2px;
      box-shadow: 0 0 0 1px #b28350 inset,
        0 0 0 1px rgb(80, 178, 128, 0.15) inset,
        0 1px 3px 1px rgb(80, 178, 128, 0.1);
      background-color: rgb(229, 200, 160, 1);
    }
    &.btn-gold.checked:hover {
      background-color: rgba(229, 200, 160, 0.8);
    }
    &.btn-gold.checked:active {
      background-color: rgba(229, 200, 160, 1);
      box-shadow: 0 0 0 1px #b28350 inset,
        0 0 0 1px rgba(200, 255, 204, 0.1) inset,
        0 1px 3px 1px rgba(0, 0, 0, 0.2);
    }
    .star,
    .new,
    .heart {
      position: absolute;
      right: 0;
      top: 0;
      padding: 8px;
      /* opacity: 0.6; */
    }
  }
  .name {
    position: relative;
  }
  .name:after {
    opacity: 0;
    content: "";
    width: 100%;
    border-bottom: 1px dashed #333;
    position: absolute;
    bottom: 0;
    left: 0;
    transition: opacity 300ms ease;
  }
  input {
    display: none;
  }
}

.instructions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin-top: 2em;
  margin-bottom: 3em;
  & h2 {
    margin-right: 4em;
    margin-top: 0.2em;
    margin-bottom: 0.2em;
  }
  .legend-wrapper {
    display: flex;
    gap: 0.5em;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 1em;
    border: 1px dashed rgb(200, 200, 200);
    border-radius: 0.5em;
    padding: 0.5em 1em;
    & img {
      margin-right: 0.5em;
    }
    & .legend-item {
      display: flex;
      align-items: center;
      color: rgb(101, 101, 101);
      &.search-hint {
        font: inherit;
        font-weight: 500;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        gap: 0.3em;
        .search-icon {
          display: none;
        }
        .search-shortcut {
          display: flex;
          align-items: center;
          gap: 0.3em;
        }
        kbd {
          padding: 0.2rem 0.4rem;
          background: white;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 500;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
          margin: 0 0.2rem;
        }
      }
    }
    & .legend-separator {
      color: rgb(200, 200, 200);
      font-size: 1.2em;
      margin: 0 0.2em;
    }
  }
}

/* Mobile: two columns of compact cards, wrapping header and legend */
@media (max-width: 700px) {
  .content {
    width: calc(100% - 2em);
  }

  .instructions {
    margin-top: 1em;
    margin-bottom: 2.5em;
    gap: 0.75em;
    & h2 {
      margin-right: 0;
      font-size: 1.4em;
    }
    .legend-wrapper {
      flex-wrap: wrap;
      width: 100%;
    }
    .legend {
      flex-wrap: wrap;
      gap: 0.4em 1em;
      padding: 0.5em 0.75em;
      font-size: 0.9em;
    }
    /* No ⌘K on touch screens: the hint becomes a search button */
    .legend:has(.search-hint) {
      width: 100%;
      box-sizing: border-box;
      padding: 0;
      border-style: solid;
      background-color: white;
    }
    /* Same nesting depth as the base rule: scoped CSS adds an attribute per
       level, so a flatter selector would lose on specificity. */
    .legend {
      & .legend-item {
        &.search-hint {
          width: 100%;
          padding: 0.7em 0.9em;
          .search-icon {
            display: block;
          }
          .search-shortcut {
            display: none;
          }
        }
      }
    }
  }

  .category {
    padding: 14px 10px 10px;
    margin-bottom: 2.5em;
    & h3 {
      left: 16px;
    }
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 0.75rem;
    label {
      width: auto;
      min-width: 0;
      padding: 0.75em 0.5em;
      gap: 0.35rem;
      & img {
        max-height: 40px;
      }
      & .name {
        font-size: 0.9em;
        text-align: center;
        line-height: 1.25;
        overflow-wrap: anywhere;
      }
      .star,
      .new,
      .heart {
        padding: 6px;
        height: 14px;
      }
    }
  }
}
</style>
