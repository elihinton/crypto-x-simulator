export default {
    name: "Navbar",
    props: {
        title : String,
        links : {
            type: Array,
            required: true
        }
    },
    template: `
        <div>
            <header class="navbar">
            <h1 class="navbarTitle"  > {{ title }}</h1>
            <nav class="right-group">
                <a 
                v-for="(link,index) in links"
                :key="index"
                @click="goTo(link.url)"
                class="primaryButton"
                >
                    {{ link.label }}
                </a>
            </nav>	
            </header>
            <hr class="header-divider"/>
        </div>
    `,
    methods: {
        goTo(url){
            window.location.href = url;
        }
    }
}

