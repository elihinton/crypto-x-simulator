export default {
    name: "Footer",
    props: {
        text : {
            type: String,
            required: true
        }
        
    },
    template: `
        <div>
            <hr class="footerDivider">
            <footer class="footerContent"> 
                <p>{{ text }}</p>
            </footer>
        </div>
    `
}

