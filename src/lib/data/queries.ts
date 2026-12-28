/** GraphQL operations against the Sawi gateway (PostGraphile). */

const TRANSLATIONS = /* GraphQL */ `
  nodes {
    language
    designation
    shortDescription
    description
  }
`;

/** Every published article of the restaurant with what the menu shows, in one round trip. */
export const CATALOG = /* GraphQL */ `
  query Catalog($idOrg: String, $idEtb: String) {
    categories(condition: { idOrg: $idOrg, idEtb: $idEtb }, orderBy: SORT_INDEX_ASC) {
      nodes {
        id
        slug
        reference
        designation
        description
        shortDescription
        image
        sortIndex
        categoryTranslationsByIdCategory {
          ${TRANSLATIONS}
        }
      }
    }
    articles(condition: { idOrg: $idOrg, idEtb: $idEtb, isPublish: true }, orderBy: SORT_INDEX_ASC) {
      nodes {
        id
        slug
        reference
        designation
        description
        shortDescription
        media
        gallery
        sortIndex
        saleUnit
        isExtra
        isBillingExtra
        # What placeOrder charges: SQL taxed_price(), current pricing minus the active discount, plus tax
        taxedPrice
        articleTranslationsByIdArticle {
          ${TRANSLATIONS}
        }
        articleCategoriesByIdArticle {
          nodes {
            idCategory
          }
        }
        articleTagsByIdArticle {
          nodes {
            tagByIdTag {
              slug
              isActive
            }
          }
        }
        pricingsByIdArticle(orderBy: EFFECT_DATE_ASC) {
          nodes {
            id
            effectDate
            purchasePrice
            fees
            profitMargin
            profitType
            taxByIdTax {
              value
            }
          }
        }
        discountsByIdArticle(filter: { idClient: { isNull: true } }, orderBy: START_DATE_ASC) {
          nodes {
            id
            value
            profitType
            startDate
            endDate
          }
        }
        mediaByIdArticle(orderBy: SORT_INDEX_ASC) {
          nodes {
            path
          }
        }
      }
    }
  }
`;

export const RESTAURANT = /* GraphQL */ `
  query Restaurant($idOrg: String, $idEtb: String) {
    establishments(condition: { id: $idEtb, idOrg: $idOrg }) {
      nodes {
        designation
        slogan
        phone
        email
        address
        city
        zipCode
        country
        latitude
        longitude
        cover
      }
    }
    workingHours(condition: { idOrg: $idOrg, idEtb: $idEtb }) {
      nodes {
        dayOfWeek
        openTime
        closeTime
        isClosed
      }
    }
  }
`;

export const BLOG = /* GraphQL */ `
  query Blog($idOrg: String, $idEtb: String) {
    blogPosts(condition: { idOrg: $idOrg, idEtb: $idEtb }, filter: { publishedAt: { isNull: false } }) {
      nodes {
        id
        slug
        title
        description
        shortDescription
        cover
        publishedAt
        metaTitle
        metaDescription
        language
        translationOf
        idBlogPostCategory
        blogPostRelatedArticlesByIdBlogPost {
          nodes {
            idArticle
          }
        }
      }
    }
    blogPostCategories(condition: { idOrg: $idOrg, idEtb: $idEtb }) {
      nodes {
        id
        slug
        designation
      }
    }
  }
`;

/** One coupon of the restaurant by code (case-insensitive). The table is hidden from anonymous callers. */
export const VOUCHER = /* GraphQL */ `
  query Voucher($idOrg: String, $idEtb: String, $code: String!) {
    vouchers(condition: { idOrg: $idOrg, idEtb: $idEtb }, filter: { code: { equalToInsensitive: $code } }, first: 1) {
      nodes {
        code
        type
        value
        minOrderAmount
        maxUsageCount
        usedCount
        startDate
        endDate
        isActive
        idClient
        idArticle
      }
    }
  }
`;

/** Guest order, cash on delivery. The gateway prices every line itself (current pricing and discount). */
export const PLACE_ORDER = /* GraphQL */ `
  mutation PlaceOrder(
    $orderArticles: [OrderArticle!]!
    $customDeliveryAddress: String
    $deliveryClientName: String
    $deliveryPhone: String
    $deliveryEmail: String
    $clientNote: String
    $metadata: JSON
  ) {
    placeOrder(
      orderArticles: $orderArticles
      customDeliveryAddress: $customDeliveryAddress
      deliveryClientName: $deliveryClientName
      deliveryPhone: $deliveryPhone
      deliveryEmail: $deliveryEmail
      clientNote: $clientNote
      metadata: $metadata
      sendEmailToAdmin: true
    ) {
      success
      message
      id
      reference
    }
  }
`;
