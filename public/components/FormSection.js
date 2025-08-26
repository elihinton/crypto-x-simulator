export default {
    name: "FormSection",
  
    props: {
      formtitle: {
        type: String,
        required: true
      },
      formlabels: {
        type: Array,
        required: true
      },
      forminputtypes: {
        type: Array,
        required: true
      }
    },
  
    template: `
      <section class="formWrapper">
        <h1 class="formHeader">{{ formtitle }}</h1>
        <form id="signupForm" class="signupForm">
          <div class="signupFormLabels">
            <label 
              v-for="(label, index) in formlabels" 
              :key="'label' + index" 
              :for="'input' + index">
              {{ label }}
            </label>
          </div>
          <div class="signupFormInput">
            <input 
              v-for="(actualType, index) in forminputtypes"
              :key="'input' + index"
              :type="actualType.type"
              :id="'input' + index"
              :name="actualType.name"
            />
          </div>
        </form>
        <button type="submit" form="signupForm">Submit</button>
      </section>
    `
};
  