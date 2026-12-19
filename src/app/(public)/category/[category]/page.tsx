'use client'
import ProductCard from "@/app/_components/product/ProductCard"
import { products } from "../../page"


const page = () => {
  const handleQuantityChange = () => {
    // console.log(product.id, quantity);

    // Connect your global cart logic here.
  };
  return (
    <>
      <div>
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4">
          {
            products.map((e, i) => {
              return (
                <div key={i}>
                  <ProductCard
                    width={'auto'}
                    product={e}
                    onQuantityChange={handleQuantityChange}
                  />
                </div>
              )
            })
          }
        </section>

      </div>


    </>
  )
}

export default page